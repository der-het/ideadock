const mongoose = require("mongoose");

const Message = require("../models/Message");
const WorkspaceMember = require("../models/WorkspaceMember");

const {
  getWorkspaceAccess,
  sameId,
  accessError,
} = require("./workspaceAccessService");

const populateMessage = (query) => {
  return query
    .populate("sender", "name avatar role")
    .populate("receiver", "name avatar role");
};

const validatePrivateAccess = async (workspace, senderId, receiverId) => {
  if (!mongoose.isValidObjectId(receiverId)) {
    throw accessError("Invalid receiver ID", 400);
  }

  if (sameId(senderId, receiverId)) {
    throw accessError("You cannot message yourself", 400);
  }

  const senderIsOwner = sameId(workspace.owner, senderId);

  const receiverIsOwner = sameId(workspace.owner, receiverId);

  if (!senderIsOwner && !receiverIsOwner) {
    throw accessError(
      "Private messaging is restricted to owner-member conversations",
    );
  }

  const receiver = await WorkspaceMember.exists({
    workspace: workspace._id,
    user: receiverId,
    status: {
      $in: ["active", "leave_requested"],
    },
  });

  if (!receiver) {
    throw accessError("Recipient is not an active workspace member");
  }

  return true;
};

const createMessage = async ({
  workspaceId,
  senderId,
  receiverId = null,
  type = "team",
  content,
}) => {
  if (!["team", "private"].includes(type)) {
    throw accessError("Invalid message type", 400);
  }

  if (
    typeof content !== "string" ||
    !content.trim() ||
    content.trim().length > 5000
  ) {
    throw accessError("Message must contain 1 to 5000 characters", 400);
  }

  const { workspace } = await getWorkspaceAccess(workspaceId, senderId);

  if (type === "private") {
    await validatePrivateAccess(workspace, senderId, receiverId);
  }

  const message = await Message.create({
    workspace: workspace._id,
    sender: senderId,
    receiver: type === "private" ? receiverId : null,
    type,
    content: content.trim(),
  });

  return populateMessage(Message.findById(message._id));
};

const getMessageHistory = async ({
  workspaceId,
  userId,
  type = "team",
  receiverId = null,
  before = null,
  limit = 50,
}) => {
  const { workspace } = await getWorkspaceAccess(workspaceId, userId);

  if (!["team", "private"].includes(type)) {
    throw accessError("Invalid message type", 400);
  }

  const filter = {
    workspace: workspace._id,
    type,
  };

  if (type === "private") {
    await validatePrivateAccess(workspace, userId, receiverId);

    filter.$or = [
      {
        sender: userId,
        receiver: receiverId,
      },
      {
        sender: receiverId,
        receiver: userId,
      },
    ];
  }

  const conditions = [filter];

  if (before) {
    if (!mongoose.isValidObjectId(before)) {
      throw accessError("Invalid message cursor", 400);
    }

    const cursor = await Message.findOne({
      ...filter,
      _id: before,
    }).select("_id createdAt");

    if (!cursor) {
      throw accessError("Message cursor not found", 404);
    }

    conditions.push({
      $or: [
        {
          createdAt: {
            $lt: cursor.createdAt,
          },
        },
        {
          createdAt: cursor.createdAt,
          _id: {
            $lt: cursor._id,
          },
        },
      ],
    });
  }

  const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));

  const messages = await populateMessage(
    Message.find({
      $and: conditions,
    })
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .limit(pageSize + 1),
  );

  const hasMore = messages.length > pageSize;

  if (hasMore) {
    messages.pop();
  }

  const nextCursor =
    hasMore && messages.length
      ? String(messages[messages.length - 1]._id)
      : null;

  messages.reverse();

  return {
    messages,
    hasMore,
    nextCursor,
  };
};

const markPrivateMessagesRead = async (workspaceId, userId, senderId) => {
  const { workspace } = await getWorkspaceAccess(workspaceId, userId);

  await validatePrivateAccess(workspace, userId, senderId);

  const result = await Message.updateMany(
    {
      workspace: workspace._id,
      type: "private",
      sender: senderId,
      receiver: userId,
      readAt: null,
    },
    {
      $set: {
        readAt: new Date(),
      },
    },
  );

  return {
    modifiedCount: result.modifiedCount,
  };
};

module.exports = {
  getWorkspaceAccess,
  validatePrivateAccess,
  createMessage,
  getMessageHistory,
  markPrivateMessagesRead,
};
