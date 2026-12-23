const mongoose = require("mongoose");

const JobPosting = require("../models/JobPosting");
const JobApplication = require("../models/JobApplication");

const {
  sameId,
  createError,
  assertRecruitmentActive,
  isJobAvailable,
  handleControllerError,
} = require("../services/recruitmentService");

const populateApplication = (query) => {
  return query
    .populate({
      path: "job",
      select:
        "title description employmentType workMode " +
        "location compensation vacancies acceptedCount " +
        "status deadline company startup owner",
      populate: [
        {
          path: "company",
          select: "name logo website companyType",
        },
        {
          path: "startup",
          select: "startupName category",
        },
      ],
    })
    .populate("company", "name logo website companyType")
    .populate("startup", "startupName category")
    .populate("applicant", "name email avatar title bio skills location")
    .populate("reviewedBy", "name avatar")
    .populate("workspace", "name status");
};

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

// APPLY FOR JOB
const applyForJob = async (req, res) => {
  try {
    if (req.user.role !== "user") {
      throw createError("Only individual accounts can apply for jobs", 403);
    }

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
      company: job.company || null,
      startup: job.startup || null,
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

// INDIVIDUAL APPLICATIONS
const getMyApplications = async (req, res) => {
  try {
    const { status } = req.query;

    validateStatusFilter(status);

    const filter = {
      applicant: req.user._id,
    };

    if (status && status !== "all") {
      filter.status = status;
    }

    const applications = await populateApplication(
      JobApplication.find(filter).sort({
        createdAt: -1,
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

// RECEIVED APPLICATIONS
const getReceivedApplications = async (req, res) => {
  try {
    const { jobId, companyId, status } = req.query;

    validateStatusFilter(status);

    const jobFilter = {
      owner: req.user._id,
    };

    if (jobId) {
      if (!mongoose.isValidObjectId(jobId)) {
        throw createError("Invalid job ID");
      }

      jobFilter._id = jobId;
    }

    if (companyId) {
      if (!mongoose.isValidObjectId(companyId)) {
        throw createError("Invalid company ID");
      }

      jobFilter.company = companyId;
    }

    const jobs = await JobPosting.find(jobFilter).select("_id");

    const filter = {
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

// RELEASE RESERVED VACANCY
const releaseReservedVacancy = async (jobId) => {
  const result = await JobPosting.updateOne(
    {
      _id: jobId,
      acceptedCount: { $gt: 0 },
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

// ACCEPT OR REJECT APPLICATION
// Compatible with standalone MongoDB.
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

    const application = await JobApplication.findById(id);

    if (!application) {
      throw createError("Application not found", 404);
    }

    const job = await JobPosting.findOne({
      _id: application.job,
      owner: req.user._id,
    });

    if (!job) {
      throw createError("Application not found", 404);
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

    // Recheck recruitment permissions before committing.
    await assertRecruitmentActive(job);

    // Only one request can change a pending application.
    const updatedApplication = await JobApplication.findOneAndUpdate(
      {
        _id: application._id,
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
    // Compensate for a reserved vacancy when
    // the application decision did not complete.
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

// WITHDRAW APPLICATION
const withdrawApplication = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw createError("Invalid application ID");
    }

    const application = await populateApplication(
      JobApplication.findOneAndUpdate(
        {
          _id: req.params.id,
          applicant: req.user._id,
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

module.exports = {
  applyForJob,
  createApplication: applyForJob,
  getMyApplications,
  getReceivedApplications,
  reviewApplication,
  updateApplicationStatus: reviewApplication,
  withdrawApplication,
};
