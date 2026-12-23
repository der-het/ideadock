const mongoose = require("mongoose");

const User = require("../models/User");
const Company = require("../models/Company");

const companyAccountFields = [
  "name",
  "email",
  "role",
  "avatar",
  "companyName",
  "companyWebsite",
  "companyDescription",
  "verificationStatus",
  "verificationNote",
  "verifiedBy",
  "verifiedAt",
  "createdAt",
  "updatedAt",
].join(" ");

const allowedStatuses = ["pending", "approved", "rejected", "suspended"];

// Prevent simultaneous verification requests for the
// same account within this backend process.
const reviewingAccounts = new Set();

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const handleError = (res, error, fallback) => {
  console.error(fallback, error);

  if (error.statusCode) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message:
        "Company database index conflict. " +
        "Please check the Company collection indexes.",
    });
  }

  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  return res.status(500).json({
    success: false,
    message: fallback,
  });
};

// GET ALL COMPANY ACCOUNTS
const getCompanyAccounts = async (req, res) => {
  try {
    const { status, search } = req.query;

    const filter = {
      role: "company",
    };

    if (status && status !== "all") {
      if (!allowedStatuses.includes(status)) {
        throw createError("Invalid verification status");
      }

      filter.verificationStatus = status;
    }

    if (typeof search === "string" && search.trim()) {
      const escaped = search
        .trim()
        .slice(0, 100)
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        {
          name: {
            $regex: escaped,
            $options: "i",
          },
        },
        {
          email: {
            $regex: escaped,
            $options: "i",
          },
        },
        {
          companyName: {
            $regex: escaped,
            $options: "i",
          },
        },
      ];
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 20),
    );

    const [accounts, total] = await Promise.all([
      User.find(filter)
        .select(companyAccountFields)
        .populate("verifiedBy", "name email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
    ]);

    const companies = await Company.find({
      companyType: "independent",
      owner: {
        $in: accounts.map((account) => account._id),
      },
    }).lean();

    const companyMap = new Map(
      companies.map((company) => [company.owner.toString(), company]),
    );

    const results = accounts.map((account) => ({
      ...account,
      company: companyMap.get(account._id.toString()) || null,
    }));

    return res.status(200).json({
      success: true,
      accounts: results,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    return handleError(res, error, "Unable to load company accounts");
  }
};

// GET COMPANY VERIFICATION STATISTICS
const getCompanyVerificationStats = async (req, res) => {
  try {
    const results = await User.aggregate([
      {
        $match: {
          role: "company",
        },
      },
      {
        $group: {
          _id: "$verificationStatus",
          count: {
            $sum: 1,
          },
        },
      },
    ]);

    const stats = {
      total: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
      suspended: 0,
    };

    results.forEach((item) => {
      stats.total += item.count;

      const status = item._id || "pending";

      if (allowedStatuses.includes(status)) {
        stats[status] += item.count;
      }
    });

    return res.status(200).json({
      success: true,
      stats,
    });
  } catch (error) {
    return handleError(res, error, "Unable to load company statistics");
  }
};

// GET SINGLE COMPANY ACCOUNT
const getCompanyAccountById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw createError("Invalid account ID");
    }

    const account = await User.findOne({
      _id: req.params.id,
      role: "company",
    })
      .select(companyAccountFields)
      .populate("verifiedBy", "name email");

    if (!account) {
      throw createError("Company account not found", 404);
    }

    const company = await Company.findOne({
      owner: account._id,
      companyType: "independent",
    });

    return res.status(200).json({
      success: true,
      account,
      company,
    });
  } catch (error) {
    return handleError(res, error, "Unable to load company account");
  }
};

// CREATE OR REACTIVATE COMPANY PROFILE
const activateCompanyProfile = async (account, adminId, note, reviewedAt) => {
  let company = await Company.findOne({
    owner: account._id,
    companyType: "independent",
  });

  if (!company) {
    // Create a complete document instead of using
    // an upsert with conditional startup validation.
    company = await Company.create({
      companyType: "independent",
      startup: null,
      owner: account._id,

      name: account.companyName,
      website: account.companyWebsite || "",
      description: account.companyDescription || "",

      status: "active",
      verificationStatus: "approved",
      verificationNote: note,
      verifiedBy: adminId,
      verifiedAt: reviewedAt,
    });

    return company;
  }

  // Preserve existing company profile information.
  company = await Company.findOneAndUpdate(
    {
      _id: company._id,
      owner: account._id,
      companyType: "independent",
    },
    {
      $set: {
        status: "active",
        verificationStatus: "approved",
        verificationNote: note,
        verifiedBy: adminId,
        verifiedAt: reviewedAt,
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  );

  if (!company) {
    throw createError("Company profile changed during approval", 409);
  }

  return company;
};

// DISABLE COMPANY PROFILE
const deactivateCompanyProfile = async (
  accountId,
  status,
  adminId,
  note,
  reviewedAt,
) => {
  return Company.findOneAndUpdate(
    {
      owner: accountId,
      companyType: "independent",
    },
    {
      $set: {
        status: "suspended",
        verificationStatus: status,
        verificationNote: note,
        verifiedBy: adminId,
        verifiedAt: reviewedAt,
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  );
};

// APPROVE, REJECT OR SUSPEND COMPANY ACCOUNT
// Standalone MongoDB compatible.
const reviewCompanyAccount = async (req, res) => {
  const { id } = req.params;

  const { status, note = "" } = req.body || {};

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid account ID",
    });
  }

  if (!["approved", "rejected", "suspended"].includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid verification decision",
    });
  }

  if (typeof note !== "string" || note.length > 1000) {
    return res.status(400).json({
      success: false,
      message: "Invalid verification note",
    });
  }

  if (["rejected", "suspended"].includes(status) && !note.trim()) {
    return res.status(400).json({
      success: false,
      message: "A reason is required",
    });
  }

  if (req.user?.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Administrator access required",
    });
  }

  const accountId = String(id).toLowerCase();

  if (reviewingAccounts.has(accountId)) {
    return res.status(409).json({
      success: false,
      message: "This account is already being reviewed",
    });
  }

  reviewingAccounts.add(accountId);

  try {
    const account = await User.findOne({
      _id: id,
      role: "company",
    }).select(companyAccountFields);

    if (!account) {
      throw createError("Company account not found", 404);
    }

    const currentStatus = account.verificationStatus || "pending";

    const transitions = {
      pending: ["approved", "rejected"],
      approved: ["suspended"],
      rejected: ["approved"],
      suspended: ["approved"],
    };

    // Allow retrying the same decision to repair
    // an interrupted multi-document update.
    const sameDecision = currentStatus === status;

    if (!sameDecision && !transitions[currentStatus]?.includes(status)) {
      throw createError(`Cannot change ${currentStatus} to ${status}`, 400);
    }

    if (
      status === "approved" &&
      (typeof account.companyName !== "string" || !account.companyName.trim())
    ) {
      throw createError("Company name is required before approval");
    }

    const reviewedAt = new Date();
    const adminId = req.user._id;
    const verificationNote = note.trim();

    const accountFilter = {
      _id: account._id,
      role: "company",
      verificationStatus: account.verificationStatus,
    };

    if (account.updatedAt) {
      accountFilter.updatedAt = account.updatedAt;
    }

    if (!account.verificationStatus) {
      accountFilter.$or = [
        {
          verificationStatus: {
            $exists: false,
          },
        },
        {
          verificationStatus: null,
        },
      ];

      delete accountFilter.verificationStatus;
    }

    const accountUpdate = {
      $set: {
        verificationStatus: status,
        verificationNote,
        verifiedBy: adminId,
        verifiedAt: reviewedAt,
      },
    };

    let reviewedAccount;
    let reviewedCompany;

    if (status === "approved") {
      // Create the company profile first.
      // Recruitment authorization must check both
      // the account and company verification status.
      reviewedCompany = await activateCompanyProfile(
        account,
        adminId,
        verificationNote,
        reviewedAt,
      );

      // Approve the account only after the
      // company profile has been created.
      reviewedAccount = await User.findOneAndUpdate(
        accountFilter,
        accountUpdate,
        {
          returnDocument: "after",
          runValidators: true,
        },
      ).select(companyAccountFields);

      if (!reviewedAccount) {
        throw createError(
          "Account changed during approval. " +
            "Refresh and review the account again.",
          409,
        );
      }
    } else {
      // Disable account authorization first.
      reviewedAccount = await User.findOneAndUpdate(
        accountFilter,
        accountUpdate,
        {
          returnDocument: "after",
          runValidators: true,
        },
      ).select(companyAccountFields);

      if (!reviewedAccount) {
        throw createError("Account changed during verification", 409);
      }

      // Then disable the company profile.
      reviewedCompany = await deactivateCompanyProfile(
        account._id,
        status,
        adminId,
        verificationNote,
        reviewedAt,
      );
    }

    console.log(
      `Company account ${status}:`,
      reviewedAccount.companyName,
      String(reviewedAccount._id),
    );

    return res.status(200).json({
      success: true,
      message: `Company account ${status}`,
      account: reviewedAccount,
      company: reviewedCompany || null,
    });
  } catch (error) {
    return handleError(res, error, "Company verification failed");
  } finally {
    reviewingAccounts.delete(accountId);
  }
};

module.exports = {
  getCompanyAccounts,
  getCompanyVerificationStats,
  getCompanyAccountById,
  reviewCompanyAccount,
};
