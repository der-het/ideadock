const mongoose = require("mongoose");

const Company = require("../models/Company");
const Startup = require("../models/Startup");
const User = require("../models/User");

const sameId = (first, second) => {
  if (!first || !second) return false;

  return String(first._id || first) === String(second._id || second);
};

const createError = (message, statusCode = 400) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  return error;
};

const getRecruitmentSource = async (user, companyId, startupId) => {
  if (user.role === "company") {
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
      startup: null,
      owner: user._id,
    };
  }

  if (user.role !== "user") {
    throw createError("Recruitment account required", 403);
  }

  let company = null;

  if (companyId) {
    if (!mongoose.isValidObjectId(companyId)) {
      throw createError("Invalid company ID");
    }

    company = await Company.findOne({
      _id: companyId,
      owner: user._id,
      status: "active",
    });

    if (!company || company.companyType === "independent") {
      throw createError("Startup company not found", 403);
    }

    if (startupId && !sameId(company.startup, startupId)) {
      throw createError("Company and startup do not match");
    }

    startupId = company.startup;
  }

  if (!mongoose.isValidObjectId(startupId)) {
    throw createError("A valid startup is required");
  }

  const startup = await Startup.findOne({
    _id: startupId,
    user: user._id,
    status: "approved",
  });

  if (!startup) {
    throw createError("You must own an approved startup", 403);
  }

  if (!company) {
    company = await Company.findOne({
      startup: startup._id,
      owner: user._id,
    });

    if (company && company.status !== "active") {
      throw createError("This company is suspended", 403);
    }
  }

  return {
    company: company?._id || null,
    startup: startup._id,
    owner: user._id,
  };
};

const isRecruitmentActive = async (job, session = null) => {
  if (!job) return false;

  if (job.company) {
    const company = await Company.findById(
      job.company._id || job.company,
    ).session(session);

    if (
      !company ||
      company.status !== "active" ||
      !sameId(company.owner, job.owner)
    ) {
      return false;
    }

    if (company.companyType === "independent") {
      if (company.verificationStatus !== "approved") {
        return false;
      }

      const owner = await User.exists({
        _id: company.owner,
        role: "company",
        verificationStatus: "approved",
      }).session(session);

      return Boolean(owner);
    }

    if (!sameId(company.startup, job.startup)) {
      return false;
    }
  }

  if (!job.startup) {
    return false;
  }

  const startup = await Startup.exists({
    _id: job.startup._id || job.startup,
    user: job.owner._id || job.owner,
    status: "approved",
  }).session(session);

  return Boolean(startup);
};

const assertRecruitmentActive = async (job, session = null) => {
  const active = await isRecruitmentActive(job, session);

  if (!active) {
    throw createError("This recruitment source is unavailable", 403);
  }
};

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

const escapeRegex = (value) => {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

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

module.exports = {
  sameId,
  createError,
  getRecruitmentSource,
  isRecruitmentActive,
  assertRecruitmentActive,
  isJobAvailable,
  escapeRegex,
  handleControllerError,
};
