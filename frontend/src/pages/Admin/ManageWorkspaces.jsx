import React, { useState, useEffect, useCallback, useRef } from "react";

import {
  getAdminWorkspaces,
  reviewWorkspace,
  updateWorkspaceStatus,
} from "../../services/workspaceService";

import { getErrorMessage } from "../../services/api";

import WorkspaceMemberManagement from "./WorkspaceMemberManagement";

import "./ManageWorkspaces.css";

const statusOptions = ["pending", "active", "suspended", "rejected", "closed"];

const getId = (value) => String(value?._id || value || "");

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString() : "—";

export default function ManageWorkspaces() {
  const [workspaces, setWorkspaces] = useState([]);

  const [loading, setLoading] = useState(true);

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");

  const [filter, setFilter] = useState("all");

  const [selected, setSelected] = useState(null);

  const [showMembers, setShowMembers] = useState(false);

  const [adminNote, setAdminNote] = useState("");

  const requestRef = useRef(0);

  const loadWorkspaces = useCallback(async (showLoading = true) => {
    const requestId = ++requestRef.current;

    if (showLoading) {
      setLoading(true);
    }

    setError("");

    try {
      const data = await getAdminWorkspaces();

      if (requestRef.current !== requestId) {
        return;
      }

      const items = Array.isArray(data) ? data : [];

      setWorkspaces(items);

      setSelected((previous) =>
        previous
          ? items.find((item) => item._id === previous._id) || null
          : null,
      );
    } catch (err) {
      if (requestRef.current === requestId) {
        setError(getErrorMessage(err));

        if ([401, 403].includes(err.response?.status)) {
          setWorkspaces([]);
          setSelected(null);
        }
      }
    } finally {
      if (requestRef.current === requestId) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadWorkspaces();

    return () => {
      requestRef.current++;
    };
  }, [loadWorkspaces]);

  const visibleWorkspaces = workspaces.filter((workspace) => {
    if (filter !== "all" && workspace.status !== filter) {
      return false;
    }

    const text = [
      workspace.name,
      workspace.company?.name,
      workspace.startup?.startupName,
      workspace.owner?.name,
      workspace.owner?.email,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return text.includes(search.trim().toLowerCase());
  });

  const openWorkspace = (workspace) => {
    setSelected(workspace);
    setAdminNote(workspace.adminNote || "");
    setShowMembers(false);
    setError("");
    setSuccess("");
  };

  const closeWorkspace = () => {
    if (busy) return;

    setSelected(null);
    setShowMembers(false);
    setAdminNote("");
    setError("");
    setSuccess("");
  };

  const handleReview = async (status) => {
    if (busy || !selected || selected.status !== "pending") {
      return;
    }

    if (status === "rejected" && !adminNote.trim()) {
      setError("Enter a reason for rejecting this request.");

      return;
    }

    const confirmed = window.confirm(
      status === "active"
        ? "Approve this workspace and activate its membership?"
        : "Reject this workspace creation request?",
    );

    if (!confirmed) return;

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const updated = await reviewWorkspace(
        selected._id,
        status,
        adminNote.trim(),
      );

      if (updated?._id) {
        setSelected(updated);
      }

      setSuccess(
        status === "active"
          ? "Workspace approved successfully."
          : "Workspace request rejected.",
      );

      await loadWorkspaces(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleStatus = async (status) => {
    if (busy || !selected) return;

    const messages = {
      active: "Reactivate this workspace?",
      suspended:
        "Suspend this workspace? Members will lose access until it is reactivated.",
      closed:
        "Permanently close this workspace? Memberships will be released and the workspace slot will become available.",
    };

    if (!window.confirm(messages[status])) {
      return;
    }

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const updated = await updateWorkspaceStatus(selected._id, status);

      if (updated?._id) {
        setSelected(updated);
      }

      setSuccess(`Workspace status changed to ${status}.`);

      await loadWorkspaces(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const getOccupiedSlots = (startupId) =>
    workspaces.filter(
      (workspace) =>
        getId(workspace.startup) === startupId &&
        workspace.occupiesSlot !== false &&
        ["pending", "active", "suspended"].includes(workspace.status),
    ).length;

  const stats = [
    {
      label: "Total workspaces",
      value: workspaces.length,
      type: "total",
    },
    ...statusOptions.map((status) => ({
      label: status.charAt(0).toUpperCase() + status.slice(1),
      value: workspaces.filter((workspace) => workspace.status === status)
        .length,
      type: status,
    })),
  ];

  return (
    <main className="sc-admin-ws">
      <header className="sc-admin-ws-header">
        <div>
          <span className="sc-admin-ws-eyebrow">PLATFORM ADMINISTRATION</span>

          <h1>Workspace management</h1>

          <p>
            Review requests, manage workspace status and oversee memberships.
          </p>
        </div>

        <button
          className="sc-admin-ws-button secondary"
          disabled={loading || busy}
          onClick={() => loadWorkspaces()}
        >
          Refresh
        </button>
      </header>

      <div className="sc-admin-ws-notice">
        Administrators manage workspace operations and membership only. Internal
        conversations and tasks remain private.
      </div>

      {error && (
        <div className="sc-admin-ws-alert error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="sc-admin-ws-alert success" role="status">
          {success}
        </div>
      )}

      <div className="sc-admin-ws-stats">
        {stats.map((stat) => (
          <button
            type="button"
            className={
              "sc-admin-ws-stat " +
              (filter === stat.type ||
              (filter === "all" && stat.type === "total")
                ? "selected"
                : "")
            }
            key={stat.type}
            onClick={() => setFilter(stat.type === "total" ? "all" : stat.type)}
          >
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
          </button>
        ))}
      </div>

      <section className="sc-admin-ws-panel">
        <div className="sc-admin-ws-toolbar">
          <input
            type="search"
            value={search}
            placeholder="Search workspaces..."
            aria-label="Search workspaces"
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={filter}
            aria-label="Filter workspace status"
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="all">All statuses</option>

            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="sc-admin-ws-empty">Loading workspaces...</div>
        ) : (
          <div className="sc-admin-ws-table-wrap">
            <table className="sc-admin-ws-table">
              <thead>
                <tr>
                  <th>Workspace</th>
                  <th>Company</th>
                  <th>Owner</th>
                  <th>Slots used</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {visibleWorkspaces.map((workspace) => {
                  const occupied = getOccupiedSlots(getId(workspace.startup));

                  return (
                    <tr key={workspace._id}>
                      <td>
                        <strong>{workspace.name}</strong>

                        <small>Slot {workspace.slot}</small>
                      </td>

                      <td>
                        {workspace.company?.name ||
                          workspace.startup?.startupName ||
                          "Unavailable"}
                      </td>

                      <td>
                        {workspace.owner?.name || "Unavailable"}

                        <small>{workspace.owner?.email}</small>
                      </td>

                      <td>
                        <div className="sc-admin-ws-slots">
                          <span>{occupied}/2</span>

                          <div>
                            <i
                              style={{
                                width: `${Math.min(occupied / 2, 1) * 100}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`sc-admin-ws-status ${workspace.status}`}
                        >
                          {workspace.status}
                        </span>
                      </td>

                      <td>{formatDate(workspace.createdAt)}</td>

                      <td>
                        <button
                          className="sc-admin-ws-button secondary"
                          onClick={() => openWorkspace(workspace)}
                        >
                          {workspace.status === "pending" ? "Review" : "Manage"}
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {visibleWorkspaces.length === 0 && (
                  <tr>
                    <td colSpan={7}>
                      <div className="sc-admin-ws-empty">
                        No matching workspaces found.
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selected && (
        <section className="sc-admin-ws-panel sc-admin-ws-details">
          <header className="sc-admin-ws-header">
            <div>
              <span className={`sc-admin-ws-status ${selected.status}`}>
                {selected.status}
              </span>

              <h2>{selected.name}</h2>

              <p>{selected.description || "No description provided."}</p>
            </div>

            <button
              className="sc-admin-ws-button secondary"
              disabled={busy}
              onClick={closeWorkspace}
            >
              Close details
            </button>
          </header>

          <div className="sc-admin-ws-info">
            <div>
              <span>Company</span>
              <strong>{selected.company?.name || "Unavailable"}</strong>
            </div>

            <div>
              <span>Startup</span>
              <strong>{selected.startup?.startupName || "Unavailable"}</strong>
            </div>

            <div>
              <span>Workspace owner</span>
              <strong>{selected.owner?.name || "Unavailable"}</strong>
            </div>

            <div>
              <span>Requested members</span>
              <strong>{selected.requestedApplications?.length || 0}</strong>
            </div>

            <div>
              <span>Workspace slot</span>
              <strong>{selected.slot} of 2</strong>
            </div>

            <div>
              <span>Request date</span>
              <strong>{formatDate(selected.createdAt)}</strong>
            </div>

            <div>
              <span>Reviewed on</span>
              <strong>{formatDate(selected.reviewedAt)}</strong>
            </div>
          </div>

          {selected.status === "pending" && (
            <div className="sc-admin-ws-review">
              <h3>Review workspace request</h3>

              <label>
                Administrator note
                <textarea
                  rows={4}
                  maxLength={1000}
                  value={adminNote}
                  placeholder="Approval note or rejection reason..."
                  onChange={(event) => setAdminNote(event.target.value)}
                />
              </label>

              <div className="sc-admin-ws-actions">
                <button
                  className="sc-admin-ws-button approve"
                  disabled={busy}
                  onClick={() => handleReview("active")}
                >
                  {busy ? "Processing..." : "Approve workspace"}
                </button>

                <button
                  className="sc-admin-ws-button danger"
                  disabled={busy}
                  onClick={() => handleReview("rejected")}
                >
                  Reject request
                </button>
              </div>
            </div>
          )}

          {selected.status !== "pending" && selected.adminNote && (
            <div className="sc-admin-ws-notice">
              <strong>Review note</strong>
              <p>{selected.adminNote}</p>
            </div>
          )}

          <div className="sc-admin-ws-actions">
            {selected.status === "active" && (
              <button
                className="sc-admin-ws-button warning"
                disabled={busy}
                onClick={() => handleStatus("suspended")}
              >
                Suspend workspace
              </button>
            )}

            {selected.status === "suspended" && (
              <button
                className="sc-admin-ws-button approve"
                disabled={busy}
                onClick={() => handleStatus("active")}
              >
                Reactivate workspace
              </button>
            )}

            {["active", "suspended"].includes(selected.status) && (
              <button
                className="sc-admin-ws-button danger"
                disabled={busy}
                onClick={() => handleStatus("closed")}
              >
                Close workspace
              </button>
            )}

            {["active", "suspended", "closed"].includes(selected.status) && (
              <button
                className="sc-admin-ws-button secondary"
                disabled={busy}
                onClick={() => setShowMembers((previous) => !previous)}
              >
                {showMembers ? "Hide members" : "Manage members"}
              </button>
            )}
          </div>

          {showMembers && (
            <WorkspaceMemberManagement
              key={selected._id}
              workspace={selected}
              onChanged={() => loadWorkspaces(false)}
            />
          )}
        </section>
      )}
    </main>
  );
}
