const Company = require("../models/Company");
const Workspace = require("../models/Workspace");
const User = require("../models/User");

const validWebsite = (value) => {
  if (!value) return true;

  try {
    const url = new URL(value);

    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
};

const getIndependentCompany = async (req, res) => {
  try {
    const account = await User.findById(req.user._id).select(
      "name email role companyName companyWebsite " +
        "companyDescription verificationStatus " +
        "verificationNote verifiedAt",
    );

    if (!account || account.role !== "company") {
      return res.status(403).json({
        success: false,
        message: "Company account required",
      });
    }

    const company = await Company.findOne({
      owner: account._id,
      companyType: "independent",
    });

    let workspaces = [];

    if (company) {
      workspaces = await Workspace.find({
        company: company._id,
      })
        .populate("teamLeader", "name avatar")
        .sort({ createdAt: -1 });
    }

    const occupiedSlots = workspaces.filter(
      (workspace) =>
        workspace.occupiesSlot === true ||
        (workspace.occupiesSlot === undefined &&
          ["pending", "active", "suspended"].includes(workspace.status)),
    ).length;

    return res.status(200).json({
      success: true,
      account,
      company,
      workspaces,
      occupiedSlots,
      maxWorkspaces: 2,
      canRecruit:
        account.verificationStatus === "approved" &&
        company?.status === "active" &&
        company?.verificationStatus === "approved",
    });
  } catch (error) {
    console.error("Independent company error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load company dashboard",
    });
  }
};

const updateIndependentCompany = async (req, res) => {
  try {
    const company = await Company.findOne({
      owner: req.user._id,
      companyType: "independent",
    });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Approved company profile not found",
      });
    }

    if (
      req.user.verificationStatus !== "approved" ||
      company.verificationStatus !== "approved" ||
      company.status !== "active"
    ) {
      return res.status(403).json({
        success: false,
        message: "Company approval is required",
      });
    }

    const updateFields = {};

    const textFields = {
      description: 5000,
      website: 500,
      industry: 100,
      location: 200,
    };

    for (const [field, maxLength] of Object.entries(textFields)) {
      if (req.body[field] === undefined) {
        continue;
      }

      if (
        typeof req.body[field] !== "string" ||
        req.body[field].trim().length > maxLength
      ) {
        return res.status(400).json({
          success: false,
          message: `Invalid ${field}`,
        });
      }

      updateFields[field] = req.body[field].trim();
    }

    if (
      updateFields.website !== undefined &&
      !validWebsite(updateFields.website)
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid company website",
      });
    }

    if (req.body.companySize !== undefined) {
      const allowedSizes = [
        "",
        "1-10",
        "11-50",
        "51-200",
        "201-500",
        "501-1000",
        "1000+",
      ];

      if (!allowedSizes.includes(req.body.companySize)) {
        return res.status(400).json({
          success: false,
          message: "Invalid company size",
        });
      }

      updateFields.companySize = req.body.companySize;
    }

    if (req.body.foundedYear !== undefined) {
      if (req.body.foundedYear === null || req.body.foundedYear === "") {
        updateFields.foundedYear = null;
      } else {
        const year = Number(req.body.foundedYear);

        if (
          !Number.isInteger(year) ||
          year < 1800 ||
          year > new Date().getFullYear()
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid founded year",
          });
        }

        updateFields.foundedYear = year;
      }
    }

    const updatedCompany = await Company.findOneAndUpdate(
      {
        _id: company._id,
        owner: req.user._id,
        status: "active",
        verificationStatus: "approved",
      },
      {
        $set: updateFields,
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!updatedCompany) {
      return res.status(409).json({
        success: false,
        message: "Company access has changed",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Company profile updated",
      company: updatedCompany,
    });
  } catch (error) {
    console.error("Company profile update error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update company profile",
    });
  }
};

const getPublicCompany = async (req, res) => {
  try {
    const mongoose = require("mongoose");

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid company ID",
      });
    }

    const company = await Company.findOne({
      _id: req.params.id,
      companyType: "independent",
      status: "active",
      verificationStatus: "approved",
    }).select(
      "name description website logo industry " +
        "location companySize foundedYear companyType " +
        "owner verificationStatus createdAt",
    );

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    const approvedOwner = await User.exists({
      _id: company.owner,
      role: "company",
      verificationStatus: "approved",
    });

    if (!approvedOwner) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    const publicCompany = company.toObject();

    delete publicCompany.owner;

    return res.status(200).json({
      success: true,
      company: publicCompany,
    });
  } catch (error) {
    console.error("Public company error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load company",
    });
  }
};

module.exports = {
  getIndependentCompany,
  updateIndependentCompany,
  getPublicCompany,
};
