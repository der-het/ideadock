const express = require("express");
const mongoose = require("mongoose");

const JoinRequest = require("../models/JoinRequest");
const Startup = require("../models/Startup");

const router = express.Router();

const { protect, adminProtect } = require("../middleware/authMiddleware");

const {
  createJoinRequest,
  getAllRequests,
  getUserRequests,
  updateRequestStatus,
} = require("../controllers/requestController");

// Verify startup owner for request decisions
const requestOwnerProtect = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID",
      });
    }

    const request = await JoinRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Join request not found",
      });
    }

    const startup = await Startup.findById(request.startup);

    if (!startup) {
      return res.status(404).json({
        success: false,
        message: "Startup not found",
      });
    }

    const isOwner = String(startup.user) === String(req.user._id);

    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You cannot manage this request",
      });
    }

    next();
  } catch (error) {
    next(error);
  }
};

// Admin can view all existing requests
router.get("/", adminProtect, getAllRequests);

// Submit a request
router.post(
  "/",
  protect,
  async (req, res, next) => {
    try {
      const { startupId } = req.body;

      if (!mongoose.isValidObjectId(startupId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid startup ID",
        });
      }

      const startup = await Startup.findOne({
        _id: startupId,
        status: "approved",
      });

      if (!startup) {
        return res.status(404).json({
          success: false,
          message: "Approved startup not found",
        });
      }

      req.body.userId = String(req.user._id);
      req.body.applicantId = String(req.user._id);

      next();
    } catch (error) {
      next(error);
    }
  },
  createJoinRequest,
);

// Current user's requests
router.get(
  "/me",
  protect,
  (req, res, next) => {
    req.params.userId = String(req.user._id);
    next();
  },
  getUserRequests,
);

// Existing user request endpoint
router.get(
  "/user/:userId",
  protect,
  (req, res, next) => {
    const isSelf = String(req.params.userId) === String(req.user._id);

    if (!isSelf && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    next();
  },
  getUserRequests,
);

// Startup owner or admin request decision
router.put("/:id/status", protect, requestOwnerProtect, updateRequestStatus);

module.exports = router;
