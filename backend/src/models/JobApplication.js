const mongoose = require("mongoose");

const jobApplicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobPosting",
      required: true,
      index: true,
    },

    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      default: null,
      index: true,
    },

    startup: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Startup",
      default: null,
      index: true,
      required: function () {
        return !this.company;
      },
    },

    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    coverLetter: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },

    portfolioUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "withdrawn"],
      default: "pending",
      index: true,
    },

    decisionNote: {
      type: String,
      maxlength: 1000,
      default: "",
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

jobApplicationSchema.index(
  {
    job: 1,
    applicant: 1,
  },
  {
    unique: true,
  },
);

jobApplicationSchema.index({
  company: 1,
  status: 1,
  createdAt: -1,
});

jobApplicationSchema.index({
  applicant: 1,
  createdAt: -1,
});

module.exports = mongoose.model("JobApplication", jobApplicationSchema);
