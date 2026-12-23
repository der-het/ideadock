import React, { useState, useEffect, useCallback } from "react";

import {
  getTaskById,
  updateTaskStatus,
  archiveTask,
  getTaskComments,
  addTaskComment,
  deleteTaskComment,
} from "../../services/taskService";

import { getErrorMessage } from "../../services/api";

const getId = (value) => String(value?._id || value || "");

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString() : "Not specified";

const statusLabels = {
  todo: "To Do",
  in_progress: "In Progress",
  under_review: "Under Review",
  completed: "Completed",
};

export default function TaskDetails({
  workspaceId,
  taskId,
  currentUserId,
  myRole,
  onClose,
  onEdit,
  onRefresh,
}) {
  const [task, setTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState("");
  const [reviewNote, setReviewNote] = useState("");
  const [page, setPage] = useState(1);
  const [hasOlder, setHasOlder] = useState(false);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const isManager = ["owner", "leader"].includes(myRole);

  const isAssignee = getId(task?.assignedTo) === String(currentUserId);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [taskData, commentData] = await Promise.all([
        getTaskById(workspaceId, taskId),
        getTaskComments(workspaceId, taskId, 1),
      ]);

      setTask(taskData);

      const items = commentData.comments || [];

      setComments(items);
      setPage(1);

      setHasOlder(commentData.hasMore ?? items.length === 50);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [workspaceId, taskId]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const runAction = async (action) => {
    if (busy) return;

    setBusy(true);
    setError("");

    try {
      await action();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const changeStatus = (status) =>
    runAction(async () => {
      const updated = await updateTaskStatus(
        workspaceId,
        taskId,
        status,
        reviewNote.trim(),
      );

      setTask(updated);
      setReviewNote("");

      await onRefresh?.();
    });

  const handleArchive = () => {
    if (
      !window.confirm(
        "Archive this task? It will be removed from the active task board.",
      )
    ) {
      return;
    }

    runAction(async () => {
      await archiveTask(workspaceId, taskId);

      await onRefresh?.();
      onClose?.();
    });
  };

  const handleComment = (event) => {
    event.preventDefault();

    if (!comment.trim()) return;

    runAction(async () => {
      await addTaskComment(workspaceId, taskId, comment.trim());

      setComment("");

      const data = await getTaskComments(workspaceId, taskId, 1);

      setComments(data.comments || []);
      setPage(1);

      setHasOlder(data.hasMore ?? (data.comments || []).length === 50);
    });
  };

  const loadOlderComments = () =>
    runAction(async () => {
      const nextPage = page + 1;

      const data = await getTaskComments(workspaceId, taskId, nextPage);

      const items = data.comments || [];

      setComments((previous) => {
        const unique = new Map();

        [...items, ...previous].forEach((item) => unique.set(item._id, item));

        return [...unique.values()].sort(
          (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
        );
      });

      setPage(nextPage);

      setHasOlder(data.hasMore ?? items.length === 50);
    });

  const handleDeleteComment = (commentId) => {
    if (!window.confirm("Delete this comment?")) {
      return;
    }

    runAction(async () => {
      await deleteTaskComment(workspaceId, taskId, commentId);

      setComments((previous) =>
        previous.filter((item) => item._id !== commentId),
      );
    });
  };

  const transitions = [];

  if (task && (isManager || isAssignee)) {
    if (task.status === "todo") {
      transitions.push({
        status: "in_progress",
        label: "Start task",
      });
    }

    if (task.status === "in_progress") {
      transitions.push({
        status: "under_review",
        label: "Submit for review",
      });

      if (isManager) {
        transitions.push({
          status: "todo",
          label: "Return to To Do",
        });
      }
    }

    if (task.status === "under_review" && isManager) {
      transitions.push(
        {
          status: "completed",
          label: "Approve completion",
        },
        {
          status: "in_progress",
          label: "Request changes",
        },
      );
    }

    if (task.status === "completed" && isManager) {
      transitions.push({
        status: "todo",
        label: "Reopen task",
      });
    }
  }

  if (loading) {
    return <div className="sc-ws-empty">Loading task details...</div>;
  }

  if (!task) {
    return (
      <section className="sc-task-panel">
        <div className="sc-ws-error">{error || "Task unavailable."}</div>

        <button className="sc-ws-button secondary" onClick={onClose}>
          Back to tasks
        </button>
      </section>
    );
  }

  return (
    <section className="sc-task-panel">
      <header className="sc-task-panel-header">
        <div>
          <div className="sc-ws-tags">
            <span className="sc-ws-tag">{statusLabels[task.status]}</span>

            <span className={`sc-task-priority ${task.priority}`}>
              {task.priority}
            </span>
          </div>

          <h2>{task.title}</h2>
        </div>

        <button className="sc-ws-button secondary" onClick={onClose}>
          Back to tasks
        </button>
      </header>

      {error && (
        <div className="sc-ws-error" role="alert">
          {error}
        </div>
      )}

      <div className="sc-task-description">
        {task.description || "No description provided."}
      </div>

      <div className="sc-ws-info-grid">
        <div>
          <span>Assigned to</span>
          <strong>{task.assignedTo?.name || "Member"}</strong>
        </div>

        <div>
          <span>Created by</span>
          <strong>{task.createdBy?.name || "Manager"}</strong>
        </div>

        <div>
          <span>Start date</span>
          <strong>{formatDate(task.startDate)}</strong>
        </div>

        <div>
          <span>Deadline</span>
          <strong>{formatDate(task.dueDate)}</strong>
        </div>

        {task.completedAt && (
          <div>
            <span>Completed on</span>
            <strong>{formatDate(task.completedAt)}</strong>
          </div>
        )}
      </div>

      {task.reviewNote && (
        <div className="sc-ws-notice">
          <strong>Review feedback</strong>
          <p>{task.reviewNote}</p>
        </div>
      )}

      {transitions.length > 0 && (
        <section className="sc-task-section">
          <h3>Update task status</h3>

          {isManager && task.status === "under_review" && (
            <textarea
              rows={3}
              maxLength={2000}
              value={reviewNote}
              placeholder="Add review feedback..."
              onChange={(event) => setReviewNote(event.target.value)}
            />
          )}

          <div className="sc-ws-actions">
            {transitions.map((transition) => (
              <button
                key={transition.status}
                className={
                  "sc-ws-button " +
                  (transition.status === "in_progress" &&
                  task.status === "under_review"
                    ? "secondary"
                    : "")
                }
                disabled={busy}
                onClick={() => changeStatus(transition.status)}
              >
                {transition.label}
              </button>
            ))}
          </div>
        </section>
      )}

      {isManager && (
        <div className="sc-ws-actions">
          {task.status !== "completed" && (
            <button
              className="sc-ws-button secondary"
              disabled={busy}
              onClick={() => onEdit?.(task)}
            >
              Edit task
            </button>
          )}

          <button
            className="sc-ws-button danger"
            disabled={busy}
            onClick={handleArchive}
          >
            Archive task
          </button>
        </div>
      )}

      <section className="sc-task-section">
        <h3>Task discussion</h3>

        {hasOlder && (
          <button
            className="sc-ws-button secondary"
            disabled={busy}
            onClick={loadOlderComments}
          >
            Load older comments
          </button>
        )}

        {comments.length === 0 ? (
          <p className="sc-ws-muted">No comments yet.</p>
        ) : (
          <div className="sc-task-comments">
            {comments.map((item) => (
              <article className="sc-task-comment" key={item._id}>
                <header>
                  <strong>{item.author?.name || "Member"}</strong>

                  <span>{new Date(item.createdAt).toLocaleString()}</span>
                </header>

                <p>{item.content}</p>

                {getId(item.author) === String(currentUserId) && (
                  <button
                    className="sc-task-delete-comment"
                    disabled={busy}
                    onClick={() => handleDeleteComment(item._id)}
                  >
                    Delete comment
                  </button>
                )}
              </article>
            ))}
          </div>
        )}

        <form className="sc-task-form" onSubmit={handleComment}>
          <textarea
            rows={3}
            value={comment}
            maxLength={3000}
            required
            aria-label="Task comment"
            placeholder="Write a comment..."
            onChange={(event) => setComment(event.target.value)}
          />

          <button
            type="submit"
            className="sc-ws-button"
            disabled={busy || !comment.trim()}
          >
            Add comment
          </button>
        </form>
      </section>
    </section>
  );
}
