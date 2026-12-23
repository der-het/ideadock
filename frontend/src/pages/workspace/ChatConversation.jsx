import React, { useEffect, useLayoutEffect, useRef, useState } from "react";

import useWorkspaceChat from "../../hooks/useWorkspaceChat";

import { getAssetUrl } from "../../services/api";

import "./WorkspaceChat.css";

const getId = (value) => String(value?._id || value || "");

const formatTime = (value) =>
  value
    ? new Date(value).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

const formatDate = (value) =>
  new Date(value).toLocaleDateString([], {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export default function ChatConversation({
  workspaceId,
  currentUserId,
  type = "team",
  receiverId = null,
  title,
  subtitle,
}) {
  const [draft, setDraft] = useState("");

  const listRef = useRef(null);
  const scrollSnapshot = useRef(null);
  const shouldScroll = useRef(true);

  const {
    messages,
    loading,
    loadingOlder,
    sending,
    connected,
    error,
    hasMore,
    loadOlder,
    sendMessage,
  } = useWorkspaceChat({
    workspaceId,
    currentUserId,
    type,
    receiverId,
  });

  useEffect(() => {
    setDraft("");
    shouldScroll.current = true;
    scrollSnapshot.current = null;
  }, [workspaceId, type, receiverId]);

  useLayoutEffect(() => {
    const element = listRef.current;

    if (!element) return;

    if (scrollSnapshot.current) {
      const previous = scrollSnapshot.current;

      element.scrollTop = element.scrollHeight - previous.height + previous.top;

      scrollSnapshot.current = null;
      return;
    }

    if (shouldScroll.current) {
      element.scrollTop = element.scrollHeight;
    }
  }, [messages, loading]);

  const handleScroll = () => {
    const element = listRef.current;

    if (!element) return;

    shouldScroll.current =
      element.scrollHeight - element.scrollTop - element.clientHeight < 120;
  };

  const handleLoadOlder = async () => {
    const element = listRef.current;

    if (!element) return;

    scrollSnapshot.current = {
      height: element.scrollHeight,
      top: element.scrollTop,
    };

    const success = await loadOlder();

    if (!success) {
      scrollSnapshot.current = null;
    }
  };

  const handleSend = async (event) => {
    event?.preventDefault();

    if (sending || !connected || !draft.trim()) {
      return;
    }

    const originalDraft = draft;

    shouldScroll.current = true;

    const success = await sendMessage(originalDraft);

    if (success) {
      setDraft((current) => (current === originalDraft ? "" : current));
    }
  };

  const handleKeyDown = (event) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <section className="sc-chat-conversation">
      <header className="sc-chat-header">
        <div>
          <h2>{title}</h2>

          <p>{subtitle}</p>
        </div>

        <span
          className={
            "sc-chat-connection " + (connected ? "connected" : "disconnected")
          }
        >
          <span />

          {connected ? "Connected" : "Connecting..."}
        </span>
      </header>

      {error && (
        <div className="sc-chat-error" role="alert">
          {error}
        </div>
      )}

      <div
        ref={listRef}
        className="sc-chat-history"
        onScroll={handleScroll}
        role="log"
        aria-label="Conversation history"
      >
        {hasMore && (
          <button
            className="sc-chat-load-older"
            disabled={loadingOlder}
            onClick={handleLoadOlder}
          >
            {loadingOlder ? "Loading..." : "Load older messages"}
          </button>
        )}

        {loading ? (
          <div className="sc-chat-empty">Loading conversation...</div>
        ) : messages.length === 0 ? (
          <div className="sc-chat-empty">
            <strong>Start a conversation</strong>

            <p>Send the first message to begin communicating.</p>
          </div>
        ) : (
          messages.map((message, index) => {
            const own = getId(message.sender) === String(currentUserId);

            const sender = message.sender || {};

            const previous = messages[index - 1];

            const showDate =
              !previous ||
              formatDate(previous.createdAt) !== formatDate(message.createdAt);

            return (
              <React.Fragment key={message._id}>
                {showDate && (
                  <div className="sc-chat-date">
                    <span>{formatDate(message.createdAt)}</span>
                  </div>
                )}

                <div className={"sc-chat-message " + (own ? "own" : "other")}>
                  {!own && (
                    <div className="sc-chat-avatar">
                      {sender.avatar ? (
                        <img src={getAssetUrl(sender.avatar)} alt="" />
                      ) : (
                        (sender.name || "U").charAt(0).toUpperCase()
                      )}
                    </div>
                  )}

                  <div className="sc-chat-message-body">
                    {!own && (
                      <span className="sc-chat-sender">
                        {sender.name || "Team member"}
                      </span>
                    )}

                    <div className="sc-chat-bubble">{message.content}</div>

                    <div className="sc-chat-meta">
                      <span>{formatTime(message.createdAt)}</span>

                      {own && type === "private" && (
                        <span>{message.readAt ? "Read" : "Sent"}</span>
                      )}
                    </div>
                  </div>
                </div>
              </React.Fragment>
            );
          })
        )}
      </div>

      {!connected && (
        <div className="sc-chat-offline">
          Messaging is temporarily unavailable. Your draft will remain here
          while reconnecting.
        </div>
      )}

      <form className="sc-chat-composer" onSubmit={handleSend}>
        <div className="sc-chat-input-area">
          <textarea
            rows={2}
            value={draft}
            maxLength={5000}
            aria-label="Write a message"
            placeholder="Write a message..."
            onKeyDown={handleKeyDown}
            onChange={(event) => setDraft(event.target.value)}
          />

          <div className="sc-chat-input-footer">
            <span>Enter to send · Shift + Enter for a new line</span>

            <span>{draft.length}/5000</span>
          </div>
        </div>

        <button
          type="submit"
          className="sc-chat-send"
          disabled={sending || !connected || !draft.trim()}
        >
          {sending ? "Sending..." : "Send"}
        </button>
      </form>
    </section>
  );
}
