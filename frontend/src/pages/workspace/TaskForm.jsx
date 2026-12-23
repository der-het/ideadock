import React, { useState } from "react";

import { createTask, updateTask } from "../../services/taskService";

import { getErrorMessage } from "../../services/api";

const getId = (value) => String(value?._id || value || "");

const dateInput = (value) =>
  value ? new Date(value).toISOString().slice(0, 10) : "";

export default function TaskForm({
  workspaceId,
  members = [],
  task = null,
  onClose,
  onSaved,
}) {
  const [form, setForm] = useState({
    title: task?.title || "",
    description: task?.description || "",
    assignedTo: getId(task?.assignedTo),
    priority: task?.priority || "medium",
    startDate: dateInput(task?.startDate) || dateInput(new Date()),
    dueDate: dateInput(task?.dueDate),
  });

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const activeMembers = members.filter((member) => member.status === "active");

  const changeField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (busy) return;

    setError("");

    if (!form.title.trim()) {
      setError("Task title is required.");
      return;
    }

    if (!form.assignedTo) {
      setError("Select a team member.");
      return;
    }

    if (form.dueDate && form.startDate && form.dueDate < form.startDate) {
      setError("Deadline cannot be before the start date.");
      return;
    }

    setBusy(true);

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        assignedTo: form.assignedTo,
        priority: form.priority,
        startDate: form.startDate
          ? new Date(`${form.startDate}T00:00:00`).toISOString()
          : new Date().toISOString(),
        dueDate: form.dueDate
          ? new Date(`${form.dueDate}T23:59:59`).toISOString()
          : null,
      };

      const savedTask = task
        ? await updateTask(workspaceId, task._id, payload)
        : await createTask(workspaceId, payload);

      await onSaved?.(savedTask);

      onClose?.();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="sc-task-panel">
      <header className="sc-task-panel-header">
        <div>
          <h2>{task ? "Edit task" : "Create task"}</h2>

          <p>Define work and assign it to your team.</p>
        </div>

        <button
          type="button"
          className="sc-ws-button secondary"
          disabled={busy}
          onClick={onClose}
        >
          Close
        </button>
      </header>

      {error && (
        <div className="sc-ws-error" role="alert">
          {error}
        </div>
      )}

      <form className="sc-task-form" onSubmit={handleSubmit}>
        <label>
          Task title *
          <input
            name="title"
            value={form.title}
            maxLength={150}
            required
            placeholder="Enter task title"
            onChange={changeField}
          />
        </label>

        <label>
          Description
          <textarea
            name="description"
            rows={5}
            maxLength={5000}
            value={form.description}
            placeholder="Explain the work requirements..."
            onChange={changeField}
          />
        </label>

        <div className="sc-task-form-grid">
          <label>
            Assign to *
            <select
              name="assignedTo"
              value={form.assignedTo}
              required
              onChange={changeField}
            >
              <option value="">Select team member</option>

              {activeMembers.map((member) => (
                <option key={member._id} value={getId(member.user)}>
                  {member.user?.name || "Member"}
                  {" — "}
                  {member.role}
                </option>
              ))}
            </select>
          </label>

          <label>
            Priority
            <select
              name="priority"
              value={form.priority}
              onChange={changeField}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </label>

          <label>
            Start date
            <input
              type="date"
              name="startDate"
              value={form.startDate}
              onChange={changeField}
            />
          </label>

          <label>
            Deadline
            <input
              type="date"
              name="dueDate"
              min={form.startDate || undefined}
              value={form.dueDate}
              onChange={changeField}
            />
          </label>
        </div>

        <div className="sc-ws-actions">
          <button
            type="button"
            className="sc-ws-button secondary"
            disabled={busy}
            onClick={onClose}
          >
            Cancel
          </button>

          <button type="submit" className="sc-ws-button" disabled={busy}>
            {busy ? "Saving..." : task ? "Save changes" : "Create task"}
          </button>
        </div>
      </form>
    </section>
  );
}
