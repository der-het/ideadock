const express = require("express");

const { adminProtect } = require("../middleware/authMiddleware");

const User = require("../models/User");
const Company = require("../models/Company");
const JobPosting = require("../models/JobPosting");
const JobApplication = require("../models/JobApplication");
const Workspace = require("../models/Workspace");

const router = express.Router();

// ========================================
// ADMIN REPORT SUMMARY
// GET /api/reports/summary
// ========================================

router.get("/summary", adminProtect, async (req, res) => {
  try {
    const companyIds = await Company.distinct("_id", {
      companyType: "independent",
    });

    const companyFilter = {
      company: { $in: companyIds },
    };

    const [
      individuals,
      companyAccounts,
      verifiedCompanies,
      pendingCompanies,
      totalJobs,
      openJobs,
      closedJobs,
      totalApplications,
      pendingApplications,
      acceptedApplications,
      rejectedApplications,
      withdrawnApplications,
      activeWorkspaces,
      pendingWorkspaces,
      suspendedWorkspaces,
      closedWorkspaces,
    ] = await Promise.all([
      User.countDocuments({
        role: "user",
      }),

      User.countDocuments({
        role: "company",
      }),

      User.countDocuments({
        role: "company",
        verificationStatus: "approved",
      }),

      User.countDocuments({
        role: "company",
        verificationStatus: "pending",
      }),

      JobPosting.countDocuments(companyFilter),

      JobPosting.countDocuments({
        ...companyFilter,
        status: "open",
      }),

      JobPosting.countDocuments({
        ...companyFilter,
        status: "closed",
      }),

      JobApplication.countDocuments(companyFilter),

      JobApplication.countDocuments({
        ...companyFilter,
        status: "pending",
      }),

      JobApplication.countDocuments({
        ...companyFilter,
        status: "accepted",
      }),

      JobApplication.countDocuments({
        ...companyFilter,
        status: "rejected",
      }),

      JobApplication.countDocuments({
        ...companyFilter,
        status: "withdrawn",
      }),

      Workspace.countDocuments({
        ...companyFilter,
        status: "active",
      }),

      Workspace.countDocuments({
        ...companyFilter,
        status: "pending",
      }),

      Workspace.countDocuments({
        ...companyFilter,
        status: "suspended",
      }),

      Workspace.countDocuments({
        ...companyFilter,
        status: "closed",
      }),
    ]);

    return res.status(200).json({
      success: true,

      generatedAt: new Date().toISOString(),

      stats: {
        individuals,
        companyAccounts,
        verifiedCompanies,
        pendingCompanies,

        totalJobs,
        openJobs,
        closedJobs,

        totalApplications,
        pendingApplications,
        acceptedApplications,
        rejectedApplications,
        withdrawnApplications,

        activeWorkspaces,
        pendingWorkspaces,
        suspendedWorkspaces,
        closedWorkspaces,

        pendingApprovals: pendingCompanies + pendingWorkspaces,
      },
    });
  } catch (error) {
    console.error("Admin report summary error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate platform report.",
    });
  }
});

module.exports = router;
