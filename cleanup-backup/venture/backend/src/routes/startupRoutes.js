const express = require("express");
const mongoose = require("mongoose");
const Startup = require("../models/Startup");

const router = express.Router();

const { protect, adminProtect } = require("../middleware/authMiddleware");

const {
  createStartup,
  getApprovedStartups,
  getAllStartupsAdmin,
  getStartupById,
  updateStartupStatus,
  deleteStartup,
} = require("../controllers/startupController");

// Startup ownership verification
const ownerProtect = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid startup ID",
      });
    }

    const startup = await Startup.findById(req.params.id);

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
        message: "You do not own this startup",
      });
    }

    req.startup = startup;
    next();
  } catch (error) {
    next(error);
  }
};

// Public approved startups
router.get("/", getApprovedStartups);

// Authenticated startup creation
router.post(
  "/",
  protect,
  (req, res, next) => {
    req.body.user = req.user._id;
    next();
  },
  createStartup,
);

// Admin startup management
router.get("/admin/all", adminProtect, getAllStartupsAdmin);

// Public approved startup details
router.get(
  "/:id",
  async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid startup ID",
        });
      }

      const startup = await Startup.findOne({
        _id: req.params.id,
        status: "approved",
      });

      if (!startup) {
        return res.status(404).json({
          success: false,
          message: "Startup not found",
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  },
  getStartupById,
);

// Admin startup approval
router.put("/:id/status", adminProtect, updateStartupStatus);

// Owner or admin deletion
router.delete("/:id", protect, ownerProtect, deleteStartup);

module.exports = router;
