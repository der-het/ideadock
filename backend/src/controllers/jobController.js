const mongoose = require("mongoose");

const JobPosting = require("../models/JobPosting");
const Startup = require("../models/Startup");
const Company = require("../models/Company");
const User = require("../models/User");

const validId = (id) => typeof id === "string" && mongoose.isValidObjectId(id);

const sameId = (a, b) =>
  Boolean(a && b) && String(a._id || a) === String(b._id || b);

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const createError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

const parseSkills = (skills) => {
  if (typeof skills === "string") {
    skills = skills.split(",");
  }

  if (!Array.isArray(skills)) return [];

  return [
    ...new Set(
      skills
        .filter((skill) => typeof skill === "string")
        .map((skill) => skill.trim())
        .filter(Boolean),
    ),
  ];
};

const handleError = (res, error) => {
  console.error("Job controller error:", error);

  if (error.status) {
    return res.status(error.status).json({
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

  return res.status(500).json({
    success: false,
    message: "Job operation failed",
  });
};

// --------------------------------------------------
// POPULATE JOB INFORMATION
// --------------------------------------------------

const populateJob = (query) =>
  query
    .populate(
      "company",
      "name description website logo industry location companySize companyType status verificationStatus",
    )
    .populate("startup", "startupName description category status")
    .populate("owner", "name avatar title");

// --------------------------------------------------
// VERIFY INDEPENDENT COMPANY
// --------------------------------------------------

const getVerifiedCompany = async (companyId, ownerId) => {
  if (!validId(String(companyId || ""))) {
    throw createError(400, "A valid company ID is required");
  }

  const company = await Company.findOne({
    _id: companyId,
    companyType: "independent",
  });

  if (!company) {
    throw createError(404, "Company not found");
  }

  if (!sameId(company.owner, ownerId)) {
    throw createError(403, "Only the company owner can manage recruitment");
  }

  if (
    company.status !== "active" ||
    company.verificationStatus !== "approved"
  ) {
    throw createError(403, "Company must be active and approved");
  }

  const owner = await User.findOne({
    _id: company.owner,
    role: "company",
    verificationStatus: "approved",
  }).select("_id");

  if (!owner) {
    throw createError(403, "Company account verification is required");
  }

  return company;
};

// --------------------------------------------------
// VERIFY LEGACY STARTUP
// --------------------------------------------------

const getApprovedStartup = async (startupId, ownerId) => {
  if (!validId(String(startupId || ""))) {
    throw createError(400, "A valid startup ID is required");
  }

  const startup = await Startup.findById(startupId);

  if (!startup) {
    throw createError(404, "Startup not found");
  }

  if (!sameId(startup.user, ownerId)) {
    throw createError(403, "Only the startup owner can manage recruitment");
  }

  if (startup.status !== "approved") {
    throw createError(403, "Startup must be approved first");
  }

  return startup;
};

// --------------------------------------------------
// CHECK EXISTING JOB RECRUITMENT SOURCE
// --------------------------------------------------

const assertJobSourceActive = async (job) => {
  if (job.company) {
    const company = await Company.findById(job.company);

    if (
      !company ||
      company.status !== "active" ||
      company.verificationStatus !== "approved" ||
      !sameId(company.owner, job.owner)
    ) {
      throw createError(403, "Job company is unavailable");
    }

    if (company.companyType === "independent") {
      await getVerifiedCompany(company._id, job.owner);
      return;
    }

    if (
      company.companyType !== "startup" ||
      !sameId(company.startup, job.startup)
    ) {
      throw createError(403, "Invalid recruitment source");
    }
  }

  await getApprovedStartup(job.startup, job.owner);
};

// --------------------------------------------------
// VALIDATE VACANCIES
// --------------------------------------------------

const validateVacancies = (value) => {
  const vacancies = Number(value);

  if (!Number.isInteger(vacancies) || vacancies < 1 || vacancies > 100) {
    throw createError(400, "Vacancies must be between 1 and 100");
  }

  return vacancies;
};

// --------------------------------------------------
// VALIDATE DEADLINE
// --------------------------------------------------

const validateDeadline = (value) => {
  if (!value) return null;

  const deadline = new Date(value);

  if (Number.isNaN(deadline.getTime()) || deadline <= new Date()) {
    throw createError(400, "Deadline must be a valid future date");
  }

  return deadline;
};

// --------------------------------------------------
// CREATE JOB
// POST /api/jobs
// --------------------------------------------------

const createJob = async (req, res) => {
  try {
    const {
      companyId,
      startupId,
      title,
      description,
      requirements,
      skills,
      employmentType,
      workMode,
      location,
      compensation,
      vacancies,
      deadline,
    } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      throw createError(400, "Job title and description are required");
    }

    let company = null;
    let startup = null;

    // Independent company recruitment.
    if (req.user.role === "company") {
      if (req.user.verificationStatus !== "approved") {
        throw createError(403, "Company verification is required");
      }

      if (startupId) {
        throw createError(
          400,
          "Independent companies do not require a startup",
        );
      }

      company = await getVerifiedCompany(companyId, req.user._id);
    }

    // Existing founder recruitment.
    else if (req.user.role === "user") {
      if (companyId) {
        throw createError(400, "Founder recruitment requires a startup");
      }

      startup = await getApprovedStartup(startupId, req.user._id);
    }

    // Other accounts cannot publish jobs.
    else {
      throw createError(403, "Recruitment account required");
    }

    const vacancyCount = validateVacancies(vacancies ?? 1);
    const applicationDeadline = validateDeadline(deadline);

    const job = await JobPosting.create({
      company: company ? company._id : null,
      startup: startup ? startup._id : null,
      owner: req.user._id,

      title: title.trim(),
      description: description.trim(),

      requirements: requirements || "",
      skills: parseSkills(skills),

      employmentType: employmentType || "full-time",
      workMode: workMode || "remote",

      location: location || "",
      compensation: compensation || "",

      vacancies: vacancyCount,
      acceptedCount: 0,

      deadline: applicationDeadline,
      status: "open",
    });

    const populatedJob = await populateJob(JobPosting.findById(job._id));

    console.log("Job published:", String(job._id));

    return res.status(201).json({
      success: true,
      message: "Job published successfully",
      job: populatedJob,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// --------------------------------------------------
// PUBLIC JOB LISTINGS
// GET /api/jobs
// --------------------------------------------------

const getJobs = async (req, res) => {
  try {
    const { search, companyId, startupId, employmentType, workMode } =
      req.query;

    if (companyId && !validId(companyId)) {
      throw createError(400, "Invalid company ID");
    }

    if (startupId && !validId(startupId)) {
      throw createError(400, "Invalid startup ID");
    }

    if (companyId && startupId) {
      throw createError(400, "Filter by company or startup, not both");
    }

    // Approved startup sources.
    const approvedStartups = await Startup.find({
      status: "approved",
      ...(startupId ? { _id: startupId } : {}),
    }).select("_id user");

    // Approved independent company owners.
    const approvedCompanyOwnerIds = await User.distinct("_id", {
      role: "company",
      verificationStatus: "approved",
    });

    // Approved independent companies.
    const approvedCompanies = await Company.find({
      companyType: "independent",
      status: "active",
      verificationStatus: "approved",
      owner: { $in: approvedCompanyOwnerIds },
      ...(companyId ? { _id: companyId } : {}),
    }).select("_id owner");

    const sourceConditions = [];

    // Include legacy startup jobs.
    if (!companyId) {
      for (const startup of approvedStartups) {
        sourceConditions.push({
          startup: startup._id,
          company: null,
          owner: startup.user,
        });
      }

      const startupIds = approvedStartups.map((startup) => startup._id);

      const startupOwners = new Map(
        approvedStartups.map((startup) => [
          String(startup._id),
          String(startup.user),
        ]),
      );

      const legacyCompanies = await Company.find({
        companyType: "startup",
        startup: { $in: startupIds },
        status: "active",
        verificationStatus: "approved",
      }).select("_id startup owner");

      for (const company of legacyCompanies) {
        if (
          startupOwners.get(String(company.startup)) === String(company.owner)
        ) {
          sourceConditions.push({
            company: company._id,
            startup: company.startup,
            owner: company.owner,
          });
        }
      }
    }

    // Include independent company jobs.
    if (!startupId) {
      for (const company of approvedCompanies) {
        sourceConditions.push({
          company: company._id,
          startup: null,
          owner: company.owner,
        });
      }
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 20),
    );

    if (!sourceConditions.length) {
      return res.status(200).json({
        success: true,
        count: 0,
        total: 0,
        page,
        totalPages: 0,
        jobs: [],
      });
    }

    const filter = {
      status: "open",

      $expr: {
        $lt: ["$acceptedCount", "$vacancies"],
      },

      $and: [
        {
          $or: sourceConditions,
        },
        {
          $or: [{ deadline: null }, { deadline: { $gt: new Date() } }],
        },
      ],
    };

    if (employmentType) {
      if (typeof employmentType !== "string") {
        throw createError(400, "Invalid employment type");
      }

      filter.employmentType = employmentType;
    }

    if (workMode) {
      if (typeof workMode !== "string") {
        throw createError(400, "Invalid work mode");
      }

      filter.workMode = workMode;
    }

    // Search jobs, skills and company names.
    if (typeof search === "string" && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim().slice(0, 100)), "i");

      const matchingCompanies = await Company.distinct("_id", { name: regex });

      const matchingStartups = await Startup.distinct("_id", {
        startupName: regex,
      });

      filter.$and.push({
        $or: [
          { title: regex },
          { description: regex },
          { skills: regex },
          { location: regex },
          { company: { $in: matchingCompanies } },
          { startup: { $in: matchingStartups } },
        ],
      });
    }

    const [jobs, total] = await Promise.all([
      populateJob(
        JobPosting.find(filter)
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit),
      ),

      JobPosting.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: jobs.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      jobs,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// --------------------------------------------------
// PUBLIC JOB DETAILS
// GET /api/jobs/:id
// --------------------------------------------------

const getJobById = async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      throw createError(400, "Invalid job ID");
    }

    const job = await JobPosting.findById(req.params.id);

    if (!job) {
      throw createError(404, "Job not found");
    }

    try {
      await assertJobSourceActive(job);
    } catch (error) {
      if (error.status) {
        throw createError(404, "Job not found");
      }

      throw error;
    }

    const populatedJob = await populateJob(JobPosting.findById(job._id));

    return res.status(200).json({
      success: true,
      job: populatedJob,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// --------------------------------------------------
// OWNER'S JOBS
// GET /api/jobs/my
// --------------------------------------------------

const getMyJobs = async (req, res) => {
  try {
    if (!["user", "company"].includes(req.user.role)) {
      throw createError(403, "Recruitment account required");
    }

    const jobs = await populateJob(
      JobPosting.find({
        owner: req.user._id,
      }).sort({ createdAt: -1 }),
    );

    return res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// --------------------------------------------------
// UPDATE JOB
// PUT /api/jobs/:id
// --------------------------------------------------

const updateJob = async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      throw createError(400, "Invalid job ID");
    }

    const job = await JobPosting.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!job) {
      throw createError(404, "Job not found or access denied");
    }

    await assertJobSourceActive(job);

    const updates = {};

    const allowedFields = [
      "title",
      "description",
      "requirements",
      "employmentType",
      "workMode",
      "location",
      "compensation",
      "status",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (typeof req.body[field] !== "string") {
          throw createError(400, `Invalid ${field}`);
        }

        updates[field] = req.body[field].trim();
      }
    }

    if (updates.title !== undefined && !updates.title) {
      throw createError(400, "Job title is required");
    }

    if (updates.description !== undefined && !updates.description) {
      throw createError(400, "Job description is required");
    }

    if (req.body.skills !== undefined) {
      updates.skills = parseSkills(req.body.skills);
    }

    if (req.body.vacancies !== undefined) {
      updates.vacancies = validateVacancies(req.body.vacancies);
    }

    if (req.body.deadline !== undefined) {
      const incoming = req.body.deadline;
      const existing = job.deadline;

      const unchanged =
        incoming &&
        existing &&
        new Date(incoming).getTime() === new Date(existing).getTime();

      if (!unchanged) {
        updates.deadline = validateDeadline(incoming);
      }
    }

    if (updates.status === "open") {
      const effectiveDeadline =
        updates.deadline !== undefined ? updates.deadline : job.deadline;

      if (effectiveDeadline && new Date(effectiveDeadline) <= new Date()) {
        throw createError(
          400,
          "Set a future deadline before reopening this job",
        );
      }
    }

    if (!Object.keys(updates).length) {
      const populatedJob = await populateJob(JobPosting.findById(job._id));

      return res.status(200).json({
        success: true,
        message: "No changes required",
        job: populatedJob,
      });
    }

    const filter = {
      _id: job._id,
      owner: req.user._id,
      updatedAt: job.updatedAt,
    };

    if (updates.vacancies !== undefined) {
      filter.acceptedCount = {
        $lte: updates.vacancies,
      };
    }

    const updatedJob = await populateJob(
      JobPosting.findOneAndUpdate(
        filter,
        { $set: updates },
        {
          returnDocument: "after",
          runValidators: true,
        },
      ),
    );

    if (!updatedJob) {
      throw createError(
        409,
        "Job changed or vacancies are below accepted applications. Refresh and try again.",
      );
    }

    return res.status(200).json({
      success: true,
      message: "Job updated successfully",
      job: updatedJob,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// --------------------------------------------------
// CLOSE JOB
// DELETE /api/jobs/:id
// --------------------------------------------------

const closeJob = async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      throw createError(400, "Invalid job ID");
    }

    if (!["user", "company"].includes(req.user.role)) {
      throw createError(403, "Recruitment account required");
    }

    const job = await populateJob(
      JobPosting.findOneAndUpdate(
        {
          _id: req.params.id,
          owner: req.user._id,
        },
        {
          $set: {
            status: "closed",
          },
        },
        {
          returnDocument: "after",
          runValidators: true,
        },
      ),
    );

    if (!job) {
      throw createError(404, "Job not found or access denied");
    }

    return res.status(200).json({
      success: true,
      message: "Job closed successfully",
      job,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// --------------------------------------------------
// EXPORT CONTROLLERS
// --------------------------------------------------

module.exports = {
  createJob,
  getJobs,
  getJobById,
  getMyJobs,
  updateJob,
  closeJob,
};
