const express = require("express");

const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  createJob,
  getJobs,
  getJobById,
  getMyJobs,
  updateJob,
  closeJob,
} = require("../controllers/jobController");

const recruitmentProtect = (req, res, next) => {
  if (!["user", "company"].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: "Recruitment account required",
    });
  }

  if (
    req.user.role === "company" &&
    req.user.verificationStatus !== "approved"
  ) {
    return res.status(403).json({
      success: false,
      message: "Company verification is required",
    });
  }

  next();
};

// Public job listings.
router.get("/", getJobs);

// Owner's jobs.
router.get("/my", protect, getMyJobs);

// Publish a job.
router.post("/", protect, recruitmentProtect, createJob);

// Public job details.
router.get("/:id", getJobById);

// Update an existing job.
router.put("/:id", protect, recruitmentProtect, updateJob);

// Close a job.
router.delete("/:id", protect, closeJob);

module.exports = router;
