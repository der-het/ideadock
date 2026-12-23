const mongoose = require("mongoose");

const workspaceMemberSchema = new mongoose.Schema(
  {
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
      index: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobApplication",
      default: null,
    },

    role: {
      type: String,
      enum: ["owner", "leader", "member"],
      default: "member",
    },

    status: {
      type: String,
      enum: ["active", "leave_requested", "left", "removed"],
      default: "active",
    },

    membershipLocked: {
      type: Boolean,
      default: true,
    },

    joinedAt: {
      type: Date,
      default: Date.now,
    },

    leaveReason: {
      type: String,
      default: "",
      maxlength: 1000,
    },

    leaveRequestedAt: {
      type: Date,
      default: null,
    },

    leftAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Prevent duplicate membership in the same workspace
workspaceMemberSchema.index(
  {
    workspace: 1,
    user: 1,
  },
  {
    unique: true,
  },
);

// Enforce one workspace per regular member.
// Owners are exempt from this restriction.
workspaceMemberSchema.index(
  {
    user: 1,
  },
  {
    name: "unique_locked_workspace_member",
    unique: true,
    partialFilterExpression: {
      membershipLocked: true,
    },
  },
);

module.exports = mongoose.model("WorkspaceMember", workspaceMemberSchema);
