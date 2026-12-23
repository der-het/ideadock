const express = require("express");

const router = express.Router();

const { protect, adminProtect } = require("../middleware/authMiddleware");

const {
  requireCompanyAccount,
  requireVerifiedCompany,
} = require("../middleware/companyMiddleware");

const {
  getIndependentCompany,
  updateIndependentCompany,
  getPublicCompany,
} = require("../controllers/independentCompanyController");

const {
  getCompanyAccounts,
  getCompanyVerificationStats,
  getCompanyAccountById,
  reviewCompanyAccount,
} = require("../controllers/companyVerificationController");

// Public company profile
router.get("/public/:id", getPublicCompany);

// Admin company verification
router.get("/admin/accounts/stats", adminProtect, getCompanyVerificationStats);

router.get("/admin/accounts", adminProtect, getCompanyAccounts);

router.get("/admin/accounts/:id", adminProtect, getCompanyAccountById);

router.put("/admin/accounts/:id/review", adminProtect, reviewCompanyAccount);

// Company account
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

module.exports = router;
