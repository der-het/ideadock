const mongoose = require("mongoose");

const companySchema = new mongoose.Schema(
  {
    companyType: {
      type: String,
      enum: ["startup", "independent"],
      default: "startup",
      index: true,
    },

    startup: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Startup",
      default: null,

      required: function () {
        return this.companyType === "startup";
      },
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },

    website: {
      type: String,
      trim: true,
      default: "",
    },

    logo: {
      type: String,
      default: "",
    },

    industry: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    location: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },

    companySize: {
      type: String,

      enum: ["", "1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"],

      default: "",
    },

    foundedYear: {
      type: Number,
      min: 1800,
      max: new Date().getFullYear(),
      default: null,
    },

    status: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
      index: true,
    },

    verificationStatus: {
      type: String,

      enum: ["pending", "approved", "rejected", "suspended"],

      default: function () {
        return this.companyType === "independent" ? "pending" : "approved";
      },
    },

    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    verifiedAt: {
      type: Date,
      default: null,
    },

    verificationNote: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

// Ensure that startup-based companies have
// a startup reference and independent companies
// do not require one.
companySchema.pre("validate", function () {
  if (this.companyType === "independent") {
    this.startup = null;
  }
});

// One company per startup.
// Independent companies are excluded.
companySchema.index(
  {
    startup: 1,
  },
  {
    unique: true,

    partialFilterExpression: {
      startup: {
        $type: "objectId",
      },
    },

    name: "unique_company_startup",
  },
);

// One independent company per company account.
companySchema.index(
  {
    owner: 1,
  },
  {
    unique: true,

    partialFilterExpression: {
      companyType: "independent",
    },

    name: "unique_independent_company_owner",
  },
);

module.exports = mongoose.model("Company", companySchema);
