const {
  createMessage,
  getMessageHistory,
  markPrivateMessagesRead,
} = require("../services/messageService");

const { deliverMessage } = require("../socket/socketHandler");

const handleError = (res, error) => {
  console.error("Message error:", error);

  if (error.statusCode) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  return res.status(500).json({
    success: false,
    message: "Message operation failed",
  });
};

// Get team chat history
const getTeamMessages = async (req, res) => {
  try {
    const result = await getMessageHistory({
      workspaceId: req.params.workspaceId,
      userId: req.user._id,
      type: "team",
      before: req.query.before,
      limit: req.query.limit,
    });

    return res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Get private conversation history
const getPrivateMessages = async (req, res) => {
  try {
    const result = await getMessageHistory({
      workspaceId: req.params.workspaceId,
      userId: req.user._id,
      receiverId: req.params.userId,
      type: "private",
      before: req.query.before,
      limit: req.query.limit,
    });

    return res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// HTTP alternative for sending messages
const sendMessage = async (req, res) => {
  try {
    const message = await createMessage({
      workspaceId: req.params.workspaceId,
      senderId: req.user._id,
      receiverId: req.body.receiverId,
      type: req.body.type,
      content: req.body.content,
    });

    const io = req.app.get("io");

    if (io) {
      deliverMessage(io, message).catch((error) => {
        console.error("Message delivery error:", error);
      });
    }

    return res.status(201).json({
      success: true,
      message,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// Mark received private messages as read
const markAsRead = async (req, res) => {
  try {
    const updated = await markPrivateMessagesRead(
      req.params.workspaceId,
      req.user._id,
      req.params.userId,
    );

    return res.json({
      success: true,
      updated,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  getTeamMessages,
  getPrivateMessages,
  sendMessage,
  markAsRead,
};
