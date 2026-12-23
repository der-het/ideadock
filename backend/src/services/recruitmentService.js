const mongoose = require("mongoose");

const Company = require("../models/Company");
const User = require("../models/User");

// ========================================
// COMMON HELPERS
// ========================================

const sameId = (first, second) => {
  if (!first || !second) return false;

  return String(first._id || first) === String(second._id || second);
};

const createError = (message, statusCode = 400) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  return error;
};

// ========================================
// VERIFIED COMPANY RECRUITMENT
// ========================================

const getRecruitmentSource = async (user, companyId) => {
  if (!user || user.role !== "company") {
    throw createError("A company account is required for recruitment", 403);
  }

  if (user.verificationStatus !== "approved") {
    throw createError("Company verification is required", 403);
  }

  const filter = {
    owner: user._id,
    companyType: "independent",
    status: "active",
    verificationStatus: "approved",
  };

  if (companyId) {
    if (!mongoose.isValidObjectId(companyId)) {
      throw createError("Invalid company ID");
    }

    filter._id = companyId;
  }

  const company = await Company.findOne(filter);

  if (!company) {
    throw createError("Approved company profile not found", 403);
  }

  return {
    company: company._id,
    owner: user._id,
  };
};

// ========================================
// RECRUITMENT ACCESS VALIDATION
// ========================================

const isRecruitmentActive = async (job, session = null) => {
  if (!job || !job.company || !job.owner) {
    return false;
  }

  const company = await Company.findOne({
    _id: job.company._id || job.company,
    companyType: "independent",
    status: "active",
    verificationStatus: "approved",
  }).session(session);

  if (!company || !sameId(company.owner, job.owner)) {
    return false;
  }

  const owner = await User.exists({
    _id: company.owner,
    role: "company",
    verificationStatus: "approved",
  }).session(session);

  return Boolean(owner);
};

const assertRecruitmentActive = async (job, session = null) => {
  const active = await isRecruitmentActive(job, session);

  if (!active) {
    throw createError("This recruitment source is unavailable", 403);
  }
};

// ========================================
// JOB AVAILABILITY
// ========================================

const isJobAvailable = (job) => {
  if (!job || job.status !== "open") {
    return false;
  }

  if (job.acceptedCount >= job.vacancies) {
    return false;
  }

  if (job.deadline && new Date(job.deadline).getTime() <= Date.now()) {
    return false;
  }

  return true;
};

// ========================================
// SEARCH HELPER
// ========================================

const escapeRegex = (value) => {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// ========================================
// CONTROLLER ERROR HANDLING
// ========================================

const handleControllerError = (res, error, fallback) => {
  console.error(fallback, error);

  if (error.statusCode) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "This record already exists",
    });
  }

  return res.status(500).json({
    success: false,
    message: fallback,
  });
};

// ========================================
// EXPORTS
// ========================================

module.exports = {
  sameId,
  createError,
  getRecruitmentSource,

  assertRecruitmentActive,
  isJobAvailable,

  handleControllerError,
};
