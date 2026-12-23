const mongoose = require("mongoose");

const JobPosting = require("../models/JobPosting");
const JobApplication = require("../models/JobApplication");
const Company = require("../models/Company");

const {
  sameId,
  createError,
  getRecruitmentSource,
  assertRecruitmentActive,
  isJobAvailable,
  handleControllerError,
} = require("../services/recruitmentService");

// ==================================================
// POPULATE APPLICATION
// ==================================================

const populateApplication = (query) => {
  return query
    .populate({
      path: "job",
      select:
        "title description employmentType workMode " +
        "location compensation vacancies acceptedCount " +
        "status deadline company owner",
      populate: {
        path: "company",
        select: "name logo website companyType",
      },
    })
    .populate("company", "name logo website companyType")
    .populate("applicant", "name email avatar title bio skills location")
    .populate("reviewedBy", "name avatar")
    .populate("workspace", "name status");
};

// ==================================================
// VALIDATION
// ==================================================

const validatePortfolio = (value) => {
  if (!value) return true;

  try {
    const url = new URL(value);

    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
};

const validateStatusFilter = (status) => {
  if (!status || status === "all") return;

  if (!["pending", "accepted", "rejected", "withdrawn"].includes(status)) {
    throw createError("Invalid application status");
  }
};

const requireIndividualAccount = (user) => {
  if (!user || user.role !== "user") {
    throw createError(
      "Only individual accounts can manage personal applications",
      403,
    );
  }
};

const getIndependentCompanyIds = () =>
  Company.distinct("_id", {
    companyType: "independent",
  });

// ==================================================
// APPLY FOR JOB
// ==================================================

const applyForJob = async (req, res) => {
  try {
    requireIndividualAccount(req.user);

    const { jobId, coverLetter, portfolioUrl = "" } = req.body;

    if (!mongoose.isValidObjectId(jobId)) {
      throw createError("Invalid job ID");
    }

    if (
      typeof coverLetter !== "string" ||
      !coverLetter.trim() ||
      coverLetter.trim().length > 3000
    ) {
      throw createError("A cover letter of up to 3000 characters is required");
    }

    if (
      typeof portfolioUrl !== "string" ||
      portfolioUrl.length > 500 ||
      !validatePortfolio(portfolioUrl.trim())
    ) {
      throw createError("Invalid portfolio URL");
    }

    const job = await JobPosting.findById(jobId);

    if (!job) {
      throw createError("Job not found", 404);
    }

    if (sameId(job.owner, req.user._id)) {
      throw createError("You cannot apply to your own job", 403);
    }

    await assertRecruitmentActive(job);

    if (!isJobAvailable(job)) {
      throw createError("This job is no longer accepting applications", 409);
    }

    const existing = await JobApplication.exists({
      job: job._id,
      applicant: req.user._id,
    });

    if (existing) {
      throw createError("You have already applied for this job", 409);
    }

    const application = await JobApplication.create({
      job: job._id,

      company: job.company,

      applicant: req.user._id,

      coverLetter: coverLetter.trim(),

      portfolioUrl: portfolioUrl.trim(),

      status: "pending",
    });

    const populated = await populateApplication(
      JobApplication.findById(application._id),
    );

    return res.status(201).json({
      success: true,

      message: "Application submitted successfully",

      application: populated,
    });
  } catch (error) {
    return handleControllerError(res, error, "Unable to submit application");
  }
};

// ==================================================
// INDIVIDUAL APPLICATIONS
// ==================================================

const getMyApplications = async (req, res) => {
  try {
    requireIndividualAccount(req.user);

    const { status } = req.query;

    validateStatusFilter(status);

    const companyIds = await getIndependentCompanyIds();

    const filter = {
      applicant: req.user._id,

      company: {
        $in: companyIds,
      },
    };

    if (status && status !== "all") {
      filter.status = status;
    }

    const applications = await populateApplication(
      JobApplication.find(filter).sort({
        createdAt: -1,
        _id: -1,
      }),
    );

    return res.status(200).json({
      success: true,
      applications,
    });
  } catch (error) {
    return handleControllerError(res, error, "Unable to load applications");
  }
};

// ==================================================
// RECEIVED APPLICATIONS
// ==================================================

const getReceivedApplications = async (req, res) => {
  try {
    const { jobId, companyId, status } = req.query;

    validateStatusFilter(status);

    const source = await getRecruitmentSource(req.user, companyId);

    const jobFilter = {
      owner: req.user._id,

      company: source.company,
    };

    if (jobId) {
      if (!mongoose.isValidObjectId(jobId)) {
        throw createError("Invalid job ID");
      }

      jobFilter._id = jobId;
    }

    const jobs = await JobPosting.find(jobFilter).select("_id");

    const filter = {
      company: source.company,

      job: {
        $in: jobs.map((job) => job._id),
      },
    };

    if (status && status !== "all") {
      filter.status = status;
    }

    const applications = await populateApplication(
      JobApplication.find(filter).sort({
        createdAt: -1,
        _id: -1,
      }),
    );

    return res.status(200).json({
      success: true,
      applications,
    });
  } catch (error) {
    return handleControllerError(
      res,
      error,
      "Unable to load received applications",
    );
  }
};

// ==================================================
// RELEASE RESERVED VACANCY
// ==================================================

const releaseReservedVacancy = async (jobId) => {
  const result = await JobPosting.updateOne(
    {
      _id: jobId,

      acceptedCount: {
        $gt: 0,
      },
    },
    {
      $inc: {
        acceptedCount: -1,
      },
    },
  );

  if (result.modifiedCount !== 1) {
    throw new Error("Unable to release reserved job vacancy");
  }
};

// ==================================================
// ACCEPT OR REJECT APPLICATION
// Compatible with standalone MongoDB.
// ==================================================

const reviewApplication = async (req, res) => {
  let reservedJobId = null;

  let decisionCommitted = false;

  try {
    const { id } = req.params;

    const { status, decisionNote = "" } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      throw createError("Invalid application ID");
    }

    if (!["accepted", "rejected"].includes(status)) {
      throw createError("Invalid application decision");
    }

    if (typeof decisionNote !== "string" || decisionNote.length > 1000) {
      throw createError("Invalid decision note");
    }

    const source = await getRecruitmentSource(req.user);

    const application = await JobApplication.findOne({
      _id: id,

      company: source.company,
    });

    if (!application) {
      throw createError("Application not found", 404);
    }

    const job = await JobPosting.findOne({
      _id: application.job,

      owner: req.user._id,

      company: source.company,
    });

    if (!job) {
      throw createError("Application not found", 404);
    }

    if (!sameId(application.company, job.company)) {
      throw createError("Invalid application company", 403);
    }

    if (application.status !== "pending") {
      throw createError("This application has already been reviewed", 409);
    }

    await assertRecruitmentActive(job);

    // Atomically reserve one available vacancy.

    if (status === "accepted") {
      const updatedJob = await JobPosting.findOneAndUpdate(
        {
          _id: job._id,

          owner: req.user._id,

          company: source.company,

          status: "open",

          $expr: {
            $lt: ["$acceptedCount", "$vacancies"],
          },
        },
        {
          $inc: {
            acceptedCount: 1,
          },
        },
        {
          returnDocument: "after",
        },
      );

      if (!updatedJob) {
        throw createError("Job is closed or all vacancies are filled", 409);
      }

      reservedJobId = job._id;
    }

    // Recheck permissions before committing.

    await assertRecruitmentActive(job);

    // Only one request can review a pending application.

    const updatedApplication = await JobApplication.findOneAndUpdate(
      {
        _id: application._id,

        company: source.company,

        status: "pending",
      },
      {
        $set: {
          status,

          decisionNote: decisionNote.trim(),

          reviewedBy: req.user._id,

          reviewedAt: new Date(),
        },
      },
      {
        returnDocument: "after",

        runValidators: true,
      },
    );

    if (!updatedApplication) {
      throw createError("Application status has changed", 409);
    }

    decisionCommitted = true;

    const populated = await populateApplication(JobApplication.findById(id));

    return res.status(200).json({
      success: true,

      message: `Application ${status}`,

      application: populated || updatedApplication,
    });
  } catch (error) {
    // Release reserved vacancy if the review failed.

    if (reservedJobId && !decisionCommitted) {
      try {
        await releaseReservedVacancy(reservedJobId);
      } catch (rollbackError) {
        console.error("APPLICATION VACANCY ROLLBACK FAILED:", {
          jobId: String(reservedJobId),

          applicationId: req.params.id,

          error: rollbackError.message,
        });

        return res.status(500).json({
          success: false,

          message:
            "Application review failed. " +
            "Vacancy count requires administrator review.",
        });
      }
    }

    return handleControllerError(res, error, "Unable to review application");
  }
};

// ==================================================
// WITHDRAW APPLICATION
// ==================================================

const withdrawApplication = async (req, res) => {
  try {
    requireIndividualAccount(req.user);

    if (!mongoose.isValidObjectId(req.params.id)) {
      throw createError("Invalid application ID");
    }

    const companyIds = await getIndependentCompanyIds();

    const application = await populateApplication(
      JobApplication.findOneAndUpdate(
        {
          _id: req.params.id,

          applicant: req.user._id,

          company: {
            $in: companyIds,
          },

          status: "pending",
        },
        {
          $set: {
            status: "withdrawn",
          },
        },
        {
          returnDocument: "after",

          runValidators: true,
        },
      ),
    );

    if (!application) {
      throw createError("Pending application not found", 404);
    }

    return res.status(200).json({
      success: true,

      message: "Application withdrawn",

      application,
    });
  } catch (error) {
    return handleControllerError(res, error, "Unable to withdraw application");
  }
};

// ==================================================
// EXPORT CONTROLLERS
// ==================================================

module.exports = {
  applyForJob,

  createApplication: applyForJob,

  getMyApplications,

  getReceivedApplications,

  reviewApplication,

  updateApplicationStatus: reviewApplication,

  withdrawApplication,
};
