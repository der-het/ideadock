const express = require("express");

const router = express.Router();

const { protect, adminProtect } = require("../middleware/authMiddleware");

const {
  requireCompanyAccount,
  requireVerifiedCompany,
} = require("../middleware/companyMiddleware");

// Existing startup company controller.
const {
  createCompany,
  getMyCompanies,
  getCompanyById,
  updateCompany,
} = require("../controllers/companyController");

// Independent company controller.
const {
  getIndependentCompany,
  updateIndependentCompany,
  getPublicCompany,
} = require("../controllers/independentCompanyController");

// Admin verification controller.
const {
  getCompanyAccounts,
  getCompanyVerificationStats,
  getCompanyAccountById,
  reviewCompanyAccount,
} = require("../controllers/companyVerificationController");

// ------------------------------------------
// PUBLIC COMPANY PROFILE
// ------------------------------------------

router.get("/public/:id", getPublicCompany);

// ------------------------------------------
// ADMIN COMPANY VERIFICATION
// ------------------------------------------

router.get("/admin/accounts/stats", adminProtect, getCompanyVerificationStats);

router.get("/admin/accounts", adminProtect, getCompanyAccounts);

router.get("/admin/accounts/:id", adminProtect, getCompanyAccountById);

router.put("/admin/accounts/:id/review", adminProtect, reviewCompanyAccount);

// ------------------------------------------
// INDEPENDENT COMPANY ACCOUNT
// ------------------------------------------

router.get(
  "/independent/me",
  protect,
  requireCompanyAccount,
  getIndependentCompany,
);

router.put(
  "/independent/me",
  protect,
  requireVerifiedCompany,
  updateIndependentCompany,
);

// ------------------------------------------
// EXISTING STARTUP COMPANY ROUTES
// ------------------------------------------

router.post(
  "/",
  protect,
  (req, res, next) => {
    if (req.user.role !== "user") {
      return res.status(403).json({
        success: false,
        message: "Startup company creation requires an individual account",
      });
    }

    next();
  },
  createCompany,
);

router.get("/my", protect, getMyCompanies);

router.get("/:id", protect, getCompanyById);

router.put(
  "/:id",
  protect,
  (req, res, next) => {
    if (req.user.role !== "user") {
      return res.status(403).json({
        success: false,
        message: "Use your independent company profile endpoint",
      });
    }

    next();
  },
  updateCompany,
);

module.exports = router;
