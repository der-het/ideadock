const mongoose = require("mongoose");
const Company = require("../models/Company");
const User = require("../models/User");

const requireCompanyAccount = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  if (req.user.role !== "company") {
    return res.status(403).json({
      success: false,
      message: "A company account is required",
    });
  }

  next();
};

const requireVerifiedCompany = (req, res, next) => {
  return requireCompanyAccount(req, res, () => {
    if (req.user.verificationStatus !== "approved") {
      return res.status(403).json({
        success: false,
        message: "Your company account is not approved",
        verificationStatus: req.user.verificationStatus || "pending",
      });
    }

    next();
  });
};

const companyOwnerProtect = async (req, res, next) => {
  try {
    const companyId =
      req.params.companyId || req.params.id || req.body?.companyId;

    if (!mongoose.isValidObjectId(companyId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid company ID",
      });
    }

    const company = await Company.findOne({
      _id: companyId,
      companyType: "independent",
    });

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }

    if (
      req.user.role !== "company" ||
      String(company.owner) !== String(req.user._id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You do not own this company",
      });
    }

    req.company = company;
    next();
  } catch (error) {
    console.error("Company ownership error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify company ownership",
    });
  }
};

const companyOperationalProtect = async (req, res, next) => {
  try {
    const company = req.company;

    if (!company) {
      return res.status(500).json({
        success: false,
        message: "Company access was not initialized",
      });
    }

    if (
      company.companyType !== "independent" ||
      company.status !== "active" ||
      company.verificationStatus !== "approved"
    ) {
      return res.status(403).json({
        success: false,
        message: "An active verified company is required",
      });
    }

    const owner = await User.findById(company.owner).select(
      "role verificationStatus",
    );

    if (
      !owner ||
      owner.role !== "company" ||
      owner.verificationStatus !== "approved"
    ) {
      return res.status(403).json({
        success: false,
        message: "Company verification is required",
      });
    }

    next();
  } catch (error) {
    console.error("Company access error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify company access",
    });
  }
};

module.exports = {
  requireCompanyAccount,
  requireVerifiedCompany,
};
