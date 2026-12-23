const mongoose = require("mongoose");
const Category = require("../models/Category");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeSubcategories = (values) => {
  if (typeof values === "string") {
    values = values.split(",");
  }

  if (!Array.isArray(values)) return [];

  const unique = new Map();

  for (const value of values) {
    if (typeof value !== "string") continue;

    const name = value.trim();

    if (name) {
      unique.set(name.toLowerCase(), name);
    }
  }

  return [...unique.values()];
};

const handleError = (res, error) => {
  console.error("Category error:", error);

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Category already exists",
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  return res.status(500).json({
    success: false,
    message: "Category operation failed",
  });
};

// Public categories
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({
      isActive: { $ne: false },
    }).sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// All categories for admin
const getAdminCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Create category
const createCategory = async (req, res) => {
  try {
    const { name, description, subcategories, isActive } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    if (isActive !== undefined && typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be a boolean",
      });
    }

    const categoryName = name.trim();

    const existing = await Category.findOne({
      name: {
        $regex: `^${escapeRegex(categoryName)}$`,
        $options: "i",
      },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Category already exists",
      });
    }

    const category = await Category.create({
      name: categoryName,
      description: typeof description === "string" ? description.trim() : "",
      subcategories: normalizeSubcategories(subcategories),
      isActive: isActive ?? true,
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Update category
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const { name, description, subcategories, isActive } = req.body;

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Category name cannot be empty",
        });
      }

      const existing = await Category.findOne({
        _id: { $ne: id },
        name: {
          $regex: `^${escapeRegex(name.trim())}$`,
          $options: "i",
        },
      });

      if (existing) {
        return res.status(409).json({
          success: false,
          message: "Category already exists",
        });
      }

      category.name = name.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid description",
        });
      }

      category.description = description.trim();
    }

    if (subcategories !== undefined) {
      category.subcategories = normalizeSubcategories(subcategories);
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isActive must be a boolean",
        });
      }

      category.isActive = isActive;
    }

    await category.save();

    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Delete category safely
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const legacyCategoryInUse = await mongoose.connection
      .collection("startups")
      .findOne({
        category: category._id,
      });

    if (legacyCategoryInUse) {
      return res.status(409).json({
        success: false,
        message:
          "Category is in use by archived records. Deactivate it instead.",
      });
    }

    await category.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  getCategories,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
