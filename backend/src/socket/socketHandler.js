const jwt = require("jsonwebtoken");

const User = require("../models/User");
const WorkspaceMember = require("../models/WorkspaceMember");

const {
  getWorkspaceAccess,
  createMessage,
} = require("../services/messageService");

const userRoom = (userId) => `user:${userId}`;

const workspaceRoom = (workspaceId) => `workspace:${workspaceId}`;

const verifySocketUser = async (socket) => {
  const decoded = jwt.verify(socket.data.token, process.env.JWT_SECRET, {
    algorithms: ["HS256"],
  });

  const user = await User.findById(decoded.id).select("_id role");

  if (!user) {
    throw new Error("User no longer exists");
  }

  return user;
};

const deliverMessage = async (io, message) => {
  const workspaceId = String(message.workspace);

  const senderId = String(message.sender._id || message.sender);

  if (message.type === "team") {
    const sockets = await io.in(workspaceRoom(workspaceId)).fetchSockets();

    for (const socket of sockets) {
      try {
        const user = await verifySocketUser(socket);

        await getWorkspaceAccess(workspaceId, user._id);

        socket.emit("message:new", message);
      } catch {
        await socket.leave(workspaceRoom(workspaceId));
      }
    }

    return;
  }

  const receiverId = String(message.receiver._id || message.receiver);

  for (const userId of [...new Set([senderId, receiverId])]) {
    const sockets = await io.in(userRoom(userId)).fetchSockets();

    for (const socket of sockets) {
      try {
        const user = await verifySocketUser(socket);

        await getWorkspaceAccess(workspaceId, user._id);

        socket.emit("message:new", message);
      } catch {
        // Expired or unauthorized sockets
        // must not receive private messages.
      }
    }
  }
};

const initializeSocket = (io) => {
  // Authenticate socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (typeof token !== "string" || !token) {
        return next(new Error("Authentication required"));
      }

      socket.data.token = token;

      const user = await verifySocketUser(socket);

      socket.data.userId = String(user._id);

      next();
    } catch {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", async (socket) => {
    const userId = socket.data.userId;

    await socket.join(userRoom(userId));

    let messageCount = 0;
    let windowStart = Date.now();

    const allowMessage = () => {
      const now = Date.now();

      if (now - windowStart >= 10000) {
        windowStart = now;
        messageCount = 0;
      }

      messageCount++;

      return messageCount <= 20;
    };

    console.log(`Socket connected: ${socket.id}`);

    // Join authorized workspace chat
    socket.on("workspace:join", async (payload, callback) => {
      const reply = typeof callback === "function" ? callback : () => {};

      try {
        const workspaceId = payload?.workspaceId;

        await verifySocketUser(socket);

        await getWorkspaceAccess(workspaceId, userId);

        await socket.join(workspaceRoom(workspaceId));

        reply({
          success: true,
          workspaceId,
        });
      } catch (error) {
        reply({
          success: false,
          message: error.statusCode ? error.message : "Workspace access denied",
        });
      }
    });

    // Leave socket room without leaving membership
    socket.on("workspace:leave", async (payload, callback) => {
      const reply = typeof callback === "function" ? callback : () => {};

      await socket.leave(workspaceRoom(payload?.workspaceId));

      reply({
        success: true,
      });
    });

    // Send team or private message
    socket.on("message:send", async (payload, callback) => {
      const reply = typeof callback === "function" ? callback : () => {};

      try {
        await verifySocketUser(socket);

        if (!allowMessage()) {
          return reply({
            success: false,
            message: "Too many messages. Please wait.",
          });
        }

        const message = await createMessage({
          workspaceId: payload?.workspaceId,

          senderId: userId,

          receiverId: payload?.receiverId,

          type: payload?.type,

          content: payload?.content,
        });

        reply({
          success: true,
          message,
        });

        try {
          await deliverMessage(io, message);
        } catch (error) {
          console.error("Message delivery error:", error);
        }
      } catch (error) {
        reply({
          success: false,
          message: error.statusCode
            ? error.message
            : "Message could not be sent",
        });
      }
    });

    // Join all currently accessible workspaces
    try {
      const memberships = await WorkspaceMember.find({
        user: userId,
        status: {
          $in: ["active", "leave_requested"],
        },
      }).select("workspace");

      for (const membership of memberships) {
        try {
          await getWorkspaceAccess(membership.workspace, userId);

          await socket.join(workspaceRoom(membership.workspace));
        } catch {
          // Ignore unavailable workspaces
        }
      }
    } catch (error) {
      console.error("Socket membership loading failed:", error);
    }

    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};

module.exports = {
  initializeSocket,
  deliverMessage,
};
