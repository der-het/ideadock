const mongoose = require("mongoose");

const Company = require("../models/Company");
const Startup = require("../models/Startup");
const Workspace = require("../models/Workspace");

const handleError = (res, error) => {
  console.error("Company error:", error);

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Company already exists for this startup",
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
    message: "Company operation failed",
  });
};

// Create company from an approved startup
const createCompany = async (req, res) => {
  try {
    const { startupId, website } = req.body;

    if (!mongoose.isValidObjectId(startupId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid startup ID",
      });
    }

    const startup = await Startup.findOne({
      _id: startupId,
      user: req.user._id,
      status: "approved",
    });

    if (!startup) {
      return res.status(403).json({
        success: false,
        message: "Approved startup ownership required",
      });
    }

    const company = await Company.create({
      startup: startup._id,
      owner: req.user._id,
      name: startup.startupName,
      description: startup.description,
      website: typeof website === "string" ? website.trim() : "",
    });

    return res.status(201).json({
      success: true,
      message: "Company created successfully",
      company,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Get founder's companies
const getMyCompanies = async (req, res) => {
  try {
    const companies = await Company.find({
      owner: req.user._id,
    })
      .populate("startup", "startupName category status")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      companies,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Company details for owner
const getCompanyById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid company ID",
      });
    }

    const company = await Company.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    const workspaces = await Workspace.find({
      company: company._id,
    }).sort({ createdAt: -1 });

    return res.json({
      success: true,
      company,
      workspaces,
      occupiedSlots: workspaces.filter((w) => w.occupiesSlot).length,
      maximumWorkspaces: 2,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Update company profile
const updateCompany = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid company ID",
      });
    }

    const updates = {};

    for (const field of ["name", "description", "website", "logo"]) {
      if (req.body[field] !== undefined) {
        if (typeof req.body[field] !== "string") {
          return res.status(400).json({
            success: false,
            message: `Invalid ${field}`,
          });
        }

        updates[field] = req.body[field].trim();
      }
    }

    const company = await Company.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.user._id,
      },
      {
        $set: updates,
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    return res.json({
      success: true,
      message: "Company updated successfully",
      company,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  createCompany,
  getMyCompanies,
  getCompanyById,
  updateCompany,
};
