import { useState, useEffect, useCallback, useRef } from "react";

import {
  connectSocket,
  joinWorkspaceChat,
  leaveWorkspaceChat,
  sendSocketMessage,
} from "../services/socketService";

import {
  getTeamMessages,
  getPrivateMessages,
  markMessagesRead,
} from "../services/messageService";

import { getErrorMessage } from "../services/api";

const getId = (value) => String(value?._id || value || "");

const mergeMessages = (...groups) => {
  const unique = new Map();

  groups.flat().forEach((message) => {
    if (message?._id) {
      unique.set(String(message._id), message);
    }
  });

  return [...unique.values()].sort(
    (a, b) =>
      new Date(a.createdAt) - new Date(b.createdAt) ||
      String(a._id).localeCompare(String(b._id)),
  );
};

export default function useWorkspaceChat({
  workspaceId,
  currentUserId,
  type = "team",
  receiverId = null,
}) {
  const [messages, setMessages] = useState([]);

  const [loading, setLoading] = useState(true);

  const [loadingOlder, setLoadingOlder] = useState(false);

  const [sending, setSending] = useState(false);

  const [connected, setConnected] = useState(false);

  const [error, setError] = useState("");

  const [hasMore, setHasMore] = useState(false);

  const [nextCursor, setNextCursor] = useState(null);

  const generationRef = useRef(0);
  const readyRef = useRef(false);
  const sendingRef = useRef(false);
  const olderRef = useRef(false);

  const fetchHistory = useCallback(
    (before = null) => {
      if (type === "private") {
        return getPrivateMessages(workspaceId, receiverId, before, 50);
      }

      return getTeamMessages(workspaceId, before, 50);
    },
    [workspaceId, type, receiverId],
  );

  useEffect(() => {
    const generation = ++generationRef.current;

    let active = true;

    readyRef.current = false;
    sendingRef.current = false;
    olderRef.current = false;

    setMessages([]);
    setError("");
    setHasMore(false);
    setNextCursor(null);
    setSending(false);
    setLoadingOlder(false);
    setConnected(false);

    if (!workspaceId || !currentUserId || (type === "private" && !receiverId)) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const isCurrent = () => active && generationRef.current === generation;

    const markRead = () => {
      if (type !== "private") return;

      markMessagesRead(workspaceId, receiverId).catch(() => {
        // Read tracking failure must not
        // interrupt message delivery.
      });
    };

    const loadHistory = async (initial = false) => {
      try {
        const data = await fetchHistory();

        if (!isCurrent()) return;

        setMessages((previous) => mergeMessages(previous, data.messages || []));

        if (initial) {
          setHasMore(Boolean(data.hasMore));

          setNextCursor(data.nextCursor || null);
        }

        markRead();
      } catch (err) {
        if (isCurrent()) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (isCurrent() && initial) {
          setLoading(false);
        }
      }
    };

    const socket = connectSocket();

    const handleMessage = (message) => {
      if (!isCurrent()) return;

      if (getId(message.workspace) !== String(workspaceId)) {
        return;
      }

      if (message.type !== type) return;

      if (type === "private") {
        const sender = getId(message.sender);

        const receiver = getId(message.receiver);

        const belongsToConversation =
          (sender === String(currentUserId) &&
            receiver === String(receiverId)) ||
          (sender === String(receiverId) && receiver === String(currentUserId));

        if (!belongsToConversation) {
          return;
        }

        if (receiver === String(currentUserId)) {
          markRead();
        }
      }

      setMessages((previous) => mergeMessages(previous, [message]));
    };

    const handleConnect = async () => {
      try {
        if (type === "team") {
          await joinWorkspaceChat(workspaceId);
        }

        if (!isCurrent()) return;

        readyRef.current = true;
        setConnected(true);
        setError("");

        await loadHistory(false);
      } catch (err) {
        if (isCurrent()) {
          readyRef.current = false;
          setConnected(false);
          setError(getErrorMessage(err));
        }
      }
    };

    const handleDisconnect = () => {
      if (!isCurrent()) return;

      readyRef.current = false;
      setConnected(false);
    };

    const handleConnectionError = () => {
      if (!isCurrent()) return;

      readyRef.current = false;
      setConnected(false);
    };

    if (socket) {
      socket.on("message:new", handleMessage);

      socket.on("connect", handleConnect);

      socket.on("disconnect", handleDisconnect);

      socket.on("connect_error", handleConnectionError);

      if (socket.connected) {
        handleConnect();
      }
    }

    loadHistory(true);

    return () => {
      active = false;
      readyRef.current = false;

      if (socket) {
        socket.off("message:new", handleMessage);

        socket.off("connect", handleConnect);

        socket.off("disconnect", handleDisconnect);

        socket.off("connect_error", handleConnectionError);

        if (type === "team" && socket.connected) {
          leaveWorkspaceChat(workspaceId).catch(() => {});
        }
      }
    };
  }, [workspaceId, currentUserId, type, receiverId, fetchHistory]);

  const loadOlder = useCallback(async () => {
    if (olderRef.current || !hasMore || !nextCursor) {
      return false;
    }

    const generation = generationRef.current;

    olderRef.current = true;

    setLoadingOlder(true);
    setError("");

    try {
      const data = await fetchHistory(nextCursor);

      if (generationRef.current !== generation) {
        return false;
      }

      setMessages((previous) => mergeMessages(data.messages || [], previous));

      setHasMore(Boolean(data.hasMore));

      setNextCursor(data.nextCursor || null);

      return true;
    } catch (err) {
      if (generationRef.current === generation) {
        setError(getErrorMessage(err));
      }

      return false;
    } finally {
      if (generationRef.current === generation) {
        olderRef.current = false;
        setLoadingOlder(false);
      }
    }
  }, [hasMore, nextCursor, fetchHistory]);

  const sendMessage = useCallback(
    async (content) => {
      const text = content.trim();

      if (!text || text.length > 5000 || sendingRef.current) {
        return false;
      }

      if (!readyRef.current) {
        setError("Chat is disconnected. Wait for reconnection.");

        return false;
      }

      const generation = generationRef.current;

      sendingRef.current = true;

      setSending(true);
      setError("");

      try {
        const response = await sendSocketMessage({
          workspaceId,
          receiverId: type === "private" ? receiverId : null,
          type,
          content: text,
        });

        if (generationRef.current !== generation) {
          return false;
        }

        if (response.message?._id) {
          setMessages((previous) =>
            mergeMessages(previous, [response.message]),
          );
        }

        return true;
      } catch (err) {
        if (generationRef.current === generation) {
          setError(
            getErrorMessage(err) || "Message delivery could not be confirmed.",
          );
        }

        return false;
      } finally {
        if (generationRef.current === generation) {
          sendingRef.current = false;
          setSending(false);
        }
      }
    },
    [workspaceId, receiverId, type],
  );

  return {
    messages,
    loading,
    loadingOlder,
    sending,
    connected,
    error,
    hasMore,
    loadOlder,
    sendMessage,
  };
}
