const mongoose = require("mongoose");

const User = require("../models/User");
const Category = require("../models/Category");
const Company = require("../models/Company");
const JobPosting = require("../models/JobPosting");
const JobApplication = require("../models/JobApplication");
const Workspace = require("../models/Workspace");

// Admin dashboard statistics
const getAdminStats = async (req, res) => {
  try {
    const companyIds = await Company.distinct("_id", {
      companyType: "independent",
    });

    const [
      totalUsers,
      totalCompanies,
      pendingCompanies,
      approvedCompanies,
      totalCategories,
      totalJobs,
      totalApplications,
      totalWorkspaces,
      activeWorkspaces,
    ] = await Promise.all([
      User.countDocuments(),

      User.countDocuments({
        role: "company",
      }),

      User.countDocuments({
        role: "company",
        verificationStatus: "pending",
      }),

      User.countDocuments({
        role: "company",
        verificationStatus: "approved",
      }),

      Category.countDocuments(),

      JobPosting.countDocuments({
        company: { $in: companyIds },
      }),

      JobApplication.countDocuments({
        company: { $in: companyIds },
      }),

      Workspace.countDocuments({
        company: { $in: companyIds },
      }),

      Workspace.countDocuments({
        company: { $in: companyIds },
        status: "active",
      }),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalCompanies,
        pendingCompanies,
        approvedCompanies,
        totalCategories,
        totalJobs,
        totalApplications,
        totalWorkspaces,
        activeWorkspaces,
      },
    });
  } catch (error) {
    console.error("Admin statistics error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load admin statistics",
    });
  }
};

// Get registered users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load users",
    });
  }
};

// Update user profile
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const { name, email, role, bio, skills, title, location, avatar } =
      req.body;

    // Account types must not be changed through profile editing.
    if (role !== undefined && role !== user.role) {
      return res.status(400).json({
        success: false,
        message: "Account type cannot be changed",
      });
    }

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name is required",
        });
      }

      user.name = name.trim();
    }

    if (email !== undefined) {
      if (typeof email !== "string" || !email.trim()) {
        return res.status(400).json({
          success: false,
          message: "Email is required",
        });
      }

      const normalizedEmail = email.trim().toLowerCase();

      const existing = await User.exists({
        _id: { $ne: id },
        email: normalizedEmail,
      });

      if (existing) {
        return res.status(409).json({
          success: false,
          message: "Email is already registered",
        });
      }

      user.email = normalizedEmail;
    }

    const profileFields = {
      bio,
      title,
      location,
      avatar,
    };

    for (const [field, value] of Object.entries(profileFields)) {
      if (value !== undefined) {
        if (typeof value !== "string") {
          return res.status(400).json({
            success: false,
            message: `Invalid ${field}`,
          });
        }

        user[field] = value.trim();
      }
    }

    if (skills !== undefined) {
      let parsedSkills = skills;

      if (typeof skills === "string") {
        try {
          parsedSkills = JSON.parse(skills);
        } catch {
          parsedSkills = skills.split(",");
        }
      }

      if (!Array.isArray(parsedSkills)) {
        return res.status(400).json({
          success: false,
          message: "Skills must be an array",
        });
      }

      user.skills = [
        ...new Set(
          parsedSkills
            .filter((skill) => typeof skill === "string")
            .map((skill) => skill.trim())
            .filter(Boolean),
        ),
      ];
    }

    await user.save();

    const updatedUser = await User.findById(id).select("-password");

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update user error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update user",
    });
  }
};

// Delete user safely
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (String(req.user._id) === String(user._id) || user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Administrator accounts cannot be deleted here",
      });
    }

    if (user.role === "company") {
      return res.status(409).json({
        success: false,
        message: "Suspend the company through company management instead",
      });
    }

    const [
      company,
      job,
      application,
      workspace,
      membership,
      message,
      task,
      comment,
      archivedIdea,
      archivedRequest,
    ] = await Promise.all([
      Company.exists({ owner: id }),

      JobPosting.exists({ owner: id }),

      JobApplication.exists({
        $or: [{ applicant: id }, { reviewedBy: id }],
      }),

      Workspace.exists({
        $or: [{ owner: id }, { teamLeader: id }, { reviewedBy: id }],
      }),

      mongoose.model("WorkspaceMember").exists({
        user: id,
      }),

      mongoose.model("Message").exists({
        $or: [{ sender: id }, { receiver: id }],
      }),

      mongoose.model("Task").exists({
        $or: [{ assignedTo: id }, { createdBy: id }, { reviewedBy: id }],
      }),

      mongoose.model("TaskComment").exists({
        author: id,
      }),

      mongoose.connection.collection("startups").findOne({
        user: user._id,
      }),

      mongoose.connection.collection("joinrequests").findOne({
        user: user._id,
      }),
    ]);

    if (
      company ||
      job ||
      application ||
      workspace ||
      membership ||
      message ||
      task ||
      comment ||
      archivedIdea ||
      archivedRequest
    ) {
      return res.status(409).json({
        success: false,
        message:
          "This user has associated records and cannot be safely deleted",
      });
    }

    await user.deleteOne();

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Delete user error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete user",
    });
  }
};

module.exports = {
  getAdminStats,
  getAllUsers,
  updateUser,
  deleteUser,
};
