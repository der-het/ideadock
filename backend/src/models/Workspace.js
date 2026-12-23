const mongoose = require("mongoose");

const workspaceSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },

    startup: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Startup",
      default: null,
      index: true,
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    teamLeader: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    slot: {
      type: Number,
      enum: [1, 2],
      required: true,
    },

    requestedApplications: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "JobApplication",
      },
    ],

    status: {
      type: String,
      enum: ["pending", "active", "rejected", "suspended", "closed"],
      default: "pending",
      index: true,
    },

    occupiesSlot: {
      type: Boolean,
      default: true,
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

    adminNote: {
      type: String,
      maxlength: 1000,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

workspaceSchema.index(
  {
    company: 1,
    slot: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      occupiesSlot: true,
    },
    name: "unique_company_workspace_slot",
  },
);

workspaceSchema.index({
  owner: 1,
  status: 1,
});

module.exports = mongoose.model("Workspace", workspaceSchema);
