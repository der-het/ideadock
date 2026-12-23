const {
  getWorkspaceAccess,
  sameId,
} = require("../services/workspaceAccessService");

const workspaceProtect = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const workspaceId = req.params.workspaceId || req.params.id;

    const access = await getWorkspaceAccess(workspaceId, req.user._id);

    req.workspace = access.workspace;
    req.company = access.company;
    req.membership = access.membership;
    req.workspaceAccess = access;

    next();
  } catch (error) {
    console.error("Workspace access:", error.message);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to verify workspace access",
    });
  }
};

const workspaceOwner = (req, res, next) => {
  if (
    !req.workspace ||
    !req.user ||
    !sameId(req.workspace.owner, req.user._id)
  ) {
    return res.status(403).json({
      success: false,
      message: "Workspace owner access required",
    });
  }

  next();
};

const workspaceLeader = (req, res, next) => {
  if (!req.workspace || !req.user) {
    return res.status(403).json({
      success: false,
      message: "Workspace access required",
    });
  }

  const isOwner = sameId(req.workspace.owner, req.user._id);

  const isLeader = sameId(req.workspace.teamLeader, req.user._id);

  if (!isOwner && !isLeader) {
    return res.status(403).json({
      success: false,
      message: "Team leader or owner access required",
    });
  }

  if (!isOwner && req.membership?.status !== "active") {
    return res.status(403).json({
      success: false,
      message: "Active leadership is required",
    });
  }

  next();
};

module.exports = {
  workspaceProtect,
  workspaceOwner,
  workspaceLeader,
};
