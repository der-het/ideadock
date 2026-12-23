const express = require("express");

const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  workspaceProtect,
  workspaceLeader,
} = require("../middleware/workspaceMiddleware");

const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  archiveTask,
  addComment,
  getComments,
  deleteComment,
  getTaskStats,
} = require("../controllers/taskController");

// Authenticate every task request
router.use(protect);

// Validate workspace membership
router.use("/:workspaceId", workspaceProtect);

// Workspace task statistics
router.get("/:workspaceId/stats", getTaskStats);

// Get all workspace tasks
router.get("/:workspaceId", getTasks);

// Owner or leader creates task
router.post("/:workspaceId", workspaceLeader, createTask);

// Get task details
router.get("/:workspaceId/:taskId", getTaskById);

// Owner or leader edits task
router.put("/:workspaceId/:taskId", workspaceLeader, updateTask);

// Update task status
router.put("/:workspaceId/:taskId/status", updateTaskStatus);

// Owner or leader archives task
router.delete("/:workspaceId/:taskId", workspaceLeader, archiveTask);

// Get task comments
router.get("/:workspaceId/:taskId/comments", getComments);

// Add task comment
router.post("/:workspaceId/:taskId/comments", addComment);

// Delete own task comment
router.delete("/:workspaceId/:taskId/comments/:commentId", deleteComment);

module.exports = router;
