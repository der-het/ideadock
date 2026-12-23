const mongoose = require("mongoose");

const Workspace = require("../models/Workspace");
const WorkspaceMember = require("../models/WorkspaceMember");
const Company = require("../models/Company");
const Startup = require("../models/Startup");
const User = require("../models/User");

const sameId = (first, second) => {
  if (!first || !second) return false;

  return String(first._id || first) === String(second._id || second);
};

const accessError = (message, statusCode = 403) => {
  const error = new Error(message);

  error.statusCode = statusCode;

  return error;
};

const assertCompanyActive = async (company, session = null) => {
  if (!company || company.status !== "active") {
    throw accessError("Company is unavailable or suspended");
  }

  if (company.companyType === "independent") {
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
  }

  const startup = await Startup.exists({
    _id: company.startup,
    user: company.owner,
    status: "approved",
  }).session(session);

  if (!startup) {
    throw accessError("The linked startup is not approved");
  }

  return company;
};

const assertWorkspaceCompany = async (workspace, session = null) => {
  const company = await Company.findById(workspace.company).session(session);

  await assertCompanyActive(company, session);

  if (!sameId(company.owner, workspace.owner)) {
    throw accessError("Workspace ownership is invalid");
  }

  if (
    company.companyType !== "independent" &&
    !sameId(company.startup, workspace.startup)
  ) {
    throw accessError("Workspace startup is invalid");
  }

  return company;
};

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

module.exports = {
  sameId,
  accessError,
  assertCompanyActive,
  assertWorkspaceCompany,
  getWorkspaceAccess,
};
