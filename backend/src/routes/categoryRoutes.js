const express = require("express");

const router = express.Router();

const { adminProtect } = require("../middleware/authMiddleware");

const {
  getCategories,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

// Public categories
router.get("/", getCategories);

// Admin categories
router.get("/admin/all", adminProtect, getAdminCategories);

router.post("/", adminProtect, createCategory);

router.put("/:id", adminProtect, updateCategory);

router.delete("/:id", adminProtect, deleteCategory);

module.exports = router;
