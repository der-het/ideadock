const express = require("express");

const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const { workspaceProtect } = require("../middleware/workspaceMiddleware");

const {
  getTeamMessages,
  getPrivateMessages,
  sendMessage,
  markAsRead,
} = require("../controllers/messageController");

router.use(protect);

// Team chat history
router.get("/:workspaceId/team", workspaceProtect, getTeamMessages);

// Private owner-member conversation
router.get(
  "/:workspaceId/private/:userId",
  workspaceProtect,
  getPrivateMessages,
);

// Send team or private message
router.post("/:workspaceId", workspaceProtect, sendMessage);

// Mark private messages as read
router.put("/:workspaceId/private/:userId/read", workspaceProtect, markAsRead);

module.exports = router;
