const mongoose = require("mongoose");

const Workspace = require("../models/Workspace");
const WorkspaceMember = require("../models/WorkspaceMember");
const Company = require("../models/Company");
const User = require("../models/User");

// ========================================
// COMMON HELPERS
// ========================================

const sameId = (first, second) => {
  if (!first || !second) return false;

  return String(first._id || first) === String(second._id || second);
};

const accessError = (message, statusCode = 403) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  return error;
};

// ========================================
// COMPANY ACCESS VALIDATION
// ========================================

const assertCompanyActive = async (company, session = null) => {
  if (
    !company ||
    company.companyType !== "independent" ||
    company.status !== "active"
  ) {
    throw accessError("Company is unavailable or suspended");
  }

  if (company.verificationStatus !== "approved") {
    throw accessError("Company verification is required");
  }

  const owner = await User.exists({
    _id: company.owner,
    role: "company",
    verificationStatus: "approved",
  }).session(session);

  if (!owner) {
    throw accessError("Company account is not approved");
  }

  return company;
};

// ========================================
// WORKSPACE COMPANY VALIDATION
// ========================================

const assertWorkspaceCompany = async (workspace, session = null) => {
  if (
    !workspace ||
    !workspace.company ||
    !mongoose.isValidObjectId(workspace.company._id || workspace.company)
  ) {
    throw accessError("Workspace company is invalid");
  }

  const company = await Company.findById(
    workspace.company._id || workspace.company,
  ).session(session);

  await assertCompanyActive(company, session);

  if (!sameId(company.owner, workspace.owner)) {
    throw accessError("Workspace ownership is invalid");
  }

  return company;
};

// ========================================
// WORKSPACE MEMBERSHIP AND PERMISSIONS
// ========================================

const getWorkspaceAccess = async (workspaceId, userId, session = null) => {
  if (
    !mongoose.isValidObjectId(workspaceId) ||
    !mongoose.isValidObjectId(userId)
  ) {
    throw accessError("Invalid workspace or user ID", 400);
  }

  const workspace = await Workspace.findOne({
    _id: workspaceId,
    status: "active",
  }).session(session);

  if (!workspace) {
    throw accessError("Active workspace not found", 404);
  }

  const company = await assertWorkspaceCompany(workspace, session);

  const membership = await WorkspaceMember.findOne({
    workspace: workspace._id,
    user: userId,
    status: {
      $in: ["active", "leave_requested"],
    },
  }).session(session);

  if (!membership) {
    throw accessError("You are not a member of this workspace");
  }

  const isOwner = sameId(workspace.owner, userId);

  const isLeader = isOwner || sameId(workspace.teamLeader, userId);

  return {
    workspace,
    company,
    membership,
    isOwner,
    isLeader,
    myRole: isOwner ? "owner" : isLeader ? "leader" : "member",
  };
};

// ========================================
// EXPORTS
// ========================================

module.exports = {
  sameId,
  accessError,
  assertCompanyActive,
  assertWorkspaceCompany,
  getWorkspaceAccess,
};
