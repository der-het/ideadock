import { io } from "socket.io-client";

import { SERVER_URL, getToken } from "./api";

let socket = null;
let connectedToken = null;

export const connectSocket = () => {
  const token = getToken();

  if (!token) {
    disconnectSocket();
    return null;
  }

  if (socket && connectedToken === token) {
    if (!socket.connected && !socket.active) {
      socket.connect();
    }

    return socket;
  }

  disconnectSocket();

  connectedToken = token;

  socket = io(SERVER_URL, {
    auth: {
      token,
    },

    autoConnect: false,

    reconnection: true,

    reconnectionAttempts: 10,

    reconnectionDelay: 1000,

    reconnectionDelayMax: 5000,

    timeout: 10000,
  });

  socket.on("connect_error", (error) => {
    console.error("Socket connection error:", error.message);
  });

  socket.connect();

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }

  connectedToken = null;
};

const emitWithResponse = (event, payload) => {
  return new Promise((resolve, reject) => {
    if (!socket?.connected) {
      return reject(new Error("Real-time connection unavailable"));
    }

    socket.timeout(10000).emit(
      event,
      payload,

      (error, response) => {
        if (error) {
          return reject(new Error("Request timed out"));
        }

        if (!response?.success) {
          return reject(
            new Error(response?.message || "Socket operation failed"),
          );
        }

        resolve(response);
      },
    );
  });
};

export const joinWorkspaceChat = (workspaceId) => {
  return emitWithResponse("workspace:join", {
    workspaceId,
  });
};

export const leaveWorkspaceChat = (workspaceId) => {
  return emitWithResponse("workspace:leave", {
    workspaceId,
  });
};

export const sendSocketMessage = ({
  workspaceId,
  receiverId,
  type = "team",
  content,
}) => {
  return emitWithResponse("message:send", {
    workspaceId,
    receiverId,
    type,
    content,
  });
};

export const subscribeToMessages = (callback) => {
  const currentSocket = socket;

  if (!currentSocket) {
    return () => {};
  }

  currentSocket.on("message:new", callback);

  return () => {
    currentSocket.off("message:new", callback);
  };
};

window.addEventListener("sc:session-expired", disconnectSocket);
