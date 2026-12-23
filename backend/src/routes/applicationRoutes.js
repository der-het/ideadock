const express = require("express");

const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  applyForJob,
  getMyApplications,
  getReceivedApplications,
  reviewApplication,
  withdrawApplication,
} = require("../controllers/applicationController");

// All application routes require authentication
router.use(protect);

// Submit application
router.post("/", applyForJob);

// Applicant's applications
router.get("/my", getMyApplications);

// Applications received by startup owner
router.get("/received", getReceivedApplications);

// Owner accepts or rejects application
router.put("/:id/status", reviewApplication);

// Applicant withdraws pending application
router.put("/:id/withdraw", withdrawApplication);

module.exports = router;
