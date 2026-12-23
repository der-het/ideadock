const express = require("express");

const router = express.Router();

const { protect, adminProtect } = require("../middleware/authMiddleware");

const {
  workspaceProtect,
  workspaceOwner,
} = require("../middleware/workspaceMiddleware");

const {
  requestWorkspace,
  getMyWorkspaces,
  getWorkspace,
  getAdminWorkspaces,
  reviewWorkspace,
  appointLeader,
  requestLeave,
  reviewLeave,
  removeMember,
  addMember,
  getAdminMembers,
  adminRemoveMember,
  updateWorkspaceStatus,
} = require("../controllers/workspaceController");

// ---------------------------------------
// ADMIN ROUTES
// ---------------------------------------

router.get("/admin/all", adminProtect, getAdminWorkspaces);

router.put("/admin/:id/review", adminProtect, reviewWorkspace);

router.put("/admin/:id/status", adminProtect, updateWorkspaceStatus);

router.get("/admin/:id/members", adminProtect, getAdminMembers);

router.delete("/admin/:id/members/:userId", adminProtect, adminRemoveMember);

// ---------------------------------------
// COMPANY AND INDIVIDUAL ROUTES
// ---------------------------------------

router.post("/", protect, requestWorkspace);

router.get("/my", protect, getMyWorkspaces);

// ---------------------------------------
// WORKSPACE INTERNAL ROUTES
// ---------------------------------------

router.get("/:id", protect, workspaceProtect, getWorkspace);

router.post(
  "/:id/members",
  protect,
  workspaceProtect,
  workspaceOwner,
  addMember,
);

router.put(
  "/:id/leader",
  protect,
  workspaceProtect,
  workspaceOwner,
  appointLeader,
);

router.post("/:id/leave", protect, workspaceProtect, requestLeave);

router.put(
  "/:id/leave/:userId",
  protect,
  workspaceProtect,
  workspaceOwner,
  reviewLeave,
);

router.delete(
  "/:id/members/:userId",
  protect,
  workspaceProtect,
  workspaceOwner,
  removeMember,
);

module.exports = router;
