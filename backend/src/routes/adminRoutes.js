const express = require("express");

const router = express.Router();

const { adminProtect } = require("../middleware/authMiddleware");

const {
  getAdminStats,
  getAllUsers,
  updateUser,
  deleteUser,
  getAdminStartups,
  createAdminStartup,
  deleteAdminStartup,
  getAdminJoinRequests,
  updateJoinRequestStatus,
} = require("../controllers/adminController");

// Protect every admin route
router.use(adminProtect);

// Dashboard
router.get("/stats", getAdminStats);

// User management
router.get("/users", getAllUsers);

router.route("/users/:id").put(updateUser).delete(deleteUser);

// Startup management
router.route("/startups").get(getAdminStartups).post(createAdminStartup);

router.delete("/startups/:id", deleteAdminStartup);

// Existing join request management
router.get("/join-requests", getAdminJoinRequests);

router.put("/join-requests/:id", updateJoinRequestStatus);

module.exports = router;
