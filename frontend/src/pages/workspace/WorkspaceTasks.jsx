import React, { useState, useEffect, useCallback, useRef } from "react";

import { getTasks, getTaskStats } from "../../services/taskService";

import { getErrorMessage, getAssetUrl } from "../../services/api";

import TaskForm from "./TaskForm";
import TaskDetails from "./TaskDetails";

import "./WorkspaceTasks.css";

const columns = [
  {
    id: "todo",
    label: "To Do",
  },
  {
    id: "in_progress",
    label: "In Progress",
  },
  {
    id: "under_review",
    label: "Under Review",
  },
  {
    id: "completed",
    label: "Completed",
  },
];

const getId = (value) => String(value?._id || value || "");

const isOverdue = (task) =>
  task.dueDate &&
  task.status !== "completed" &&
  new Date(task.dueDate).getTime() < Date.now();

export default function WorkspaceTasks({
  workspace,
  members = [],
  currentUserId,
  myRole,
}) {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("");
  const [assignee, setAssignee] = useState("");
  const [mineOnly, setMineOnly] = useState(false);

  const [view, setView] = useState("board");
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [selectedTaskId, setSelectedTaskId] = useState(null);

  const requestRef = useRef(0);

  const workspaceId = workspace._id;

  const isManager = ["owner", "leader"].includes(myRole);

  const loadTasks = useCallback(
    async (showLoading = true) => {
      const requestId = ++requestRef.current;

      if (showLoading) setLoading(true);

      setError("");

      try {
        const [taskData, statsData] = await Promise.all([
          getTasks(workspaceId),
          getTaskStats(workspaceId),
        ]);

        if (requestRef.current !== requestId) {
          return;
        }

        setTasks(Array.isArray(taskData) ? taskData : []);

        setStats(statsData || {});
      } catch (err) {
        if (requestRef.current === requestId) {
          setError(getErrorMessage(err));

          if ([401, 403, 404].includes(err.response?.status)) {
            setTasks([]);
            setStats({});
            setSelectedTaskId(null);
            setShowForm(false);
          }
        }
      } finally {
        if (requestRef.current === requestId) {
          setLoading(false);
        }
      }
    },
    [workspaceId],
  );

  useEffect(() => {
    loadTasks();

    return () => {
      requestRef.current++;
    };
  }, [loadTasks]);

  const visibleTasks = tasks.filter((task) => {
    const text = [task.title, task.description, task.assignedTo?.name]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    if (!text.includes(search.trim().toLowerCase())) {
      return false;
    }

    if (priority && task.priority !== priority) {
      return false;
    }

    if (assignee && getId(task.assignedTo) !== assignee) {
      return false;
    }

    if (mineOnly && getId(task.assignedTo) !== String(currentUserId)) {
      return false;
    }

    return true;
  });

  const total = stats.total ?? tasks.length;

  const completed =
    stats.completed ??
    tasks.filter((task) => task.status === "completed").length;

  const progress = total ? Math.round((completed / total) * 100) : 0;

  const openCreate = () => {
    setEditingTask(null);
    setShowForm(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const closeForm = () => {
    setEditingTask(null);
    setShowForm(false);
  };

  const handleSaved = async () => {
    setSelectedTaskId(null);
    await loadTasks(false);
  };

  if (showForm && isManager) {
    return (
      <TaskForm
        key={editingTask?._id || "new-task"}
        workspaceId={workspaceId}
        members={members}
        task={editingTask}
        onClose={closeForm}
        onSaved={handleSaved}
      />
    );
  }

  if (selectedTaskId) {
    return (
      <TaskDetails
        key={selectedTaskId}
        workspaceId={workspaceId}
        taskId={selectedTaskId}
        currentUserId={currentUserId}
        myRole={myRole}
        onClose={() => setSelectedTaskId(null)}
        onEdit={openEdit}
        onRefresh={() => loadTasks(false)}
      />
    );
  }

  return (
    <section className="sc-tasks">
      <header className="sc-ws-section-header">
        <div>
          <h2>Task management</h2>

          <p>Organize work and track team progress.</p>
        </div>

        <div className="sc-ws-actions">
          <button
            className="sc-ws-button secondary"
            onClick={() => loadTasks()}
          >
            Refresh
          </button>

          {isManager && (
            <button className="sc-ws-button" onClick={openCreate}>
              + Create task
            </button>
          )}
        </div>
      </header>

      {error && (
        <div className="sc-ws-error" role="alert">
          {error}
        </div>
      )}

      <div className="sc-task-stats">
        {[
          {
            label: "Total tasks",
            value: total,
          },
          {
            label: "In progress",
            value: stats.inProgress ?? 0,
          },
          {
            label: "Under review",
            value: stats.underReview ?? 0,
          },
          {
            label: "Completed",
            value: completed,
          },
          {
            label: "Overdue",
            value: stats.overdue ?? 0,
          },
          {
            label: "My tasks",
            value: stats.myTasks ?? 0,
          },
        ].map((stat) => (
          <article className="sc-ws-stat" key={stat.label}>
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
          </article>
        ))}
      </div>

      <article className="sc-task-panel">
        <div className="sc-task-progress-header">
          <strong>Workspace progress</strong>
          <strong>{progress}%</strong>
        </div>

        <div
          className="sc-task-progress"
          role="progressbar"
          aria-label="Workspace task completion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div style={{ width: `${progress}%` }} />
        </div>

        <p className="sc-ws-muted">
          {completed} of {total} tasks completed
        </p>
      </article>

      <div className="sc-task-filters">
        <input
          type="search"
          aria-label="Search tasks"
          placeholder="Search tasks..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          aria-label="Filter priority"
          value={priority}
          onChange={(event) => setPriority(event.target.value)}
        >
          <option value="">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>

        <select
          aria-label="Filter assignee"
          value={assignee}
          onChange={(event) => setAssignee(event.target.value)}
        >
          <option value="">All members</option>

          {members
            .filter((member) =>
              ["active", "leave_requested"].includes(member.status),
            )
            .map((member) => (
              <option key={member._id} value={getId(member.user)}>
                {member.user?.name || "Member"}
              </option>
            ))}
        </select>

        <label className="sc-task-checkbox">
          <input
            type="checkbox"
            checked={mineOnly}
            onChange={(event) => setMineOnly(event.target.checked)}
          />
          My tasks only
        </label>
      </div>

      <div className="sc-task-view-switch">
        <button
          className={"sc-ws-button " + (view === "board" ? "" : "secondary")}
          onClick={() => setView("board")}
        >
          Kanban board
        </button>

        <button
          className={"sc-ws-button " + (view === "list" ? "" : "secondary")}
          onClick={() => setView("list")}
        >
          List view
        </button>
      </div>

      {loading ? (
        <div className="sc-ws-empty">Loading tasks...</div>
      ) : view === "board" ? (
        <div className="sc-task-board">
          {columns.map((column) => {
            const columnTasks = visibleTasks.filter(
              (task) => task.status === column.id,
            );

            return (
              <section
                className={`sc-task-column ${column.id}`}
                key={column.id}
              >
                <header>
                  <strong>{column.label}</strong>
                  <span>{columnTasks.length}</span>
                </header>

                <div className="sc-task-column-body">
                  {columnTasks.length === 0 && (
                    <div className="sc-task-column-empty">No tasks</div>
                  )}

                  {columnTasks.map((task) => (
                    <button
                      type="button"
                      className="sc-task-card"
                      key={task._id}
                      onClick={() => setSelectedTaskId(task._id)}
                    >
                      <div className="sc-ws-tags">
                        <span className={`sc-task-priority ${task.priority}`}>
                          {task.priority}
                        </span>

                        {isOverdue(task) && (
                          <span className="sc-task-overdue">Overdue</span>
                        )}
                      </div>

                      <strong>{task.title}</strong>

                      <p>{task.description || "No description"}</p>

                      <div className="sc-task-assignee">
                        <div className="sc-task-avatar">
                          {task.assignedTo?.avatar ? (
                            <img
                              src={getAssetUrl(task.assignedTo.avatar)}
                              alt=""
                            />
                          ) : (
                            (task.assignedTo?.name || "U")
                              .charAt(0)
                              .toUpperCase()
                          )}
                        </div>

                        <span>{task.assignedTo?.name || "Member"}</span>
                      </div>

                      <span className="sc-task-deadline">
                        Due:{" "}
                        {task.dueDate
                          ? new Date(task.dueDate).toLocaleDateString()
                          : "No deadline"}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="sc-task-table-wrap">
          <table className="sc-task-table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Assigned to</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Deadline</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {visibleTasks.map((task) => (
                <tr key={task._id}>
                  <td>{task.title}</td>

                  <td>{task.assignedTo?.name || "Member"}</td>

                  <td>
                    <span className={`sc-task-priority ${task.priority}`}>
                      {task.priority}
                    </span>
                  </td>

                  <td>
                    {columns.find((column) => column.id === task.status)?.label}
                  </td>

                  <td>
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString()
                      : "—"}

                    {isOverdue(task) && (
                      <span className="sc-task-overdue">Overdue</span>
                    )}
                  </td>

                  <td>
                    <button
                      className="sc-ws-button secondary"
                      onClick={() => setSelectedTaskId(task._id)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}

              {visibleTasks.length === 0 && (
                <tr>
                  <td colSpan={6}>No matching tasks found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
