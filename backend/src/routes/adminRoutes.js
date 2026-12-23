const express = require("express");

const router = express.Router();

const { adminProtect } = require("../middleware/authMiddleware");

const {
  getAdminStats,
  getAllUsers,
  updateUser,
  deleteUser,
} = require("../controllers/adminController");

// Protect every admin route
router.use(adminProtect);

// Dashboard statistics
router.get("/stats", getAdminStats);

// User management
router.get("/users", getAllUsers);

router.route("/users/:id").put(updateUser).delete(deleteUser);

module.exports = router;
