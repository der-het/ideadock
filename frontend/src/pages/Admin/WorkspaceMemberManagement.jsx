import React, { useState, useEffect, useCallback, useRef } from "react";

import {
  getAdminMembers,
  adminRemoveMember,
} from "../../services/workspaceService";

import { getErrorMessage, getAssetUrl } from "../../services/api";

const getId = (value) => String(value?._id || value || "");

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString() : "—";

export default function WorkspaceMemberManagement({ workspace, onChanged }) {
  const [members, setMembers] = useState([]);

  const [loading, setLoading] = useState(true);

  const [busyId, setBusyId] = useState("");

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");

  const [filter, setFilter] = useState("all");

  const requestRef = useRef(0);

  const workspaceId = workspace._id;

  const loadMembers = useCallback(async () => {
    const requestId = ++requestRef.current;

    setLoading(true);
    setError("");

    try {
      const data = await getAdminMembers(workspaceId);

      if (requestRef.current !== requestId) {
        return;
      }

      setMembers(Array.isArray(data) ? data : []);
    } catch (err) {
      if (requestRef.current === requestId) {
        setError(getErrorMessage(err));

        if ([401, 403, 404].includes(err.response?.status)) {
          setMembers([]);
        }
      }
    } finally {
      if (requestRef.current === requestId) {
        setLoading(false);
      }
    }
  }, [workspaceId]);

  useEffect(() => {
    loadMembers();

    return () => {
      requestRef.current++;
    };
  }, [loadMembers]);

  const handleRemove = async (member) => {
    if (busyId) return;

    const userId = getId(member.user);

    if (member.role === "owner" || userId === getId(workspace.owner)) {
      setError("The workspace owner cannot be removed.");

      return;
    }

    if (!["active", "leave_requested"].includes(member.status)) {
      return;
    }

    if (!["active", "suspended"].includes(workspace.status)) {
      return;
    }

    const confirmed = window.confirm(
      `Remove ${
        member.user?.name || "this member"
      } from the workspace? Their access will be revoked and their membership restriction released.`,
    );

    if (!confirmed) return;

    setBusyId(userId);
    setError("");
    setSuccess("");

    try {
      await adminRemoveMember(workspaceId, userId);

      setSuccess("Member removed successfully.");

      await loadMembers();
      await onChanged?.();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId("");
    }
  };

  const activeCount = members.filter(
    (member) => member.status === "active",
  ).length;

  const leaveCount = members.filter(
    (member) => member.status === "leave_requested",
  ).length;

  const inactiveCount = members.filter((member) =>
    ["left", "removed"].includes(member.status),
  ).length;

  const visibleMembers = members.filter((member) => {
    if (filter !== "all" && member.status !== filter) {
      return false;
    }

    return [member.user?.name, member.user?.email, member.role]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(search.trim().toLowerCase());
  });

  return (
    <section className="sc-admin-ws-members">
      <header className="sc-admin-ws-header">
        <div>
          <h3>Workspace membership</h3>

          <p>View participants and membership history.</p>
        </div>

        <button
          className="sc-admin-ws-button secondary"
          disabled={loading || Boolean(busyId)}
          onClick={loadMembers}
        >
          Refresh members
        </button>
      </header>

      <div className="sc-admin-ws-member-stats">
        <div>
          <span>Active</span>
          <strong>{activeCount}</strong>
        </div>

        <div>
          <span>Leave requested</span>
          <strong>{leaveCount}</strong>
        </div>

        <div>
          <span>Former members</span>
          <strong>{inactiveCount}</strong>
        </div>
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

      <div className="sc-admin-ws-toolbar">
        <input
          type="search"
          value={search}
          placeholder="Search members..."
          aria-label="Search members"
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={filter}
          aria-label="Filter membership status"
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="all">All memberships</option>

          <option value="active">Active</option>

          <option value="leave_requested">Leave requested</option>

          <option value="left">Left</option>

          <option value="removed">Removed</option>
        </select>
      </div>

      {loading ? (
        <div className="sc-admin-ws-empty">Loading workspace members...</div>
      ) : (
        <div className="sc-admin-ws-table-wrap">
          <table className="sc-admin-ws-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Membership lock</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {visibleMembers.map((member) => {
                const userId = getId(member.user);

                const isOwner =
                  member.role === "owner" || userId === getId(workspace.owner);

                const canRemove =
                  !isOwner &&
                  ["active", "leave_requested"].includes(member.status) &&
                  ["active", "suspended"].includes(workspace.status);

                return (
                  <tr key={member._id}>
                    <td>
                      <div className="sc-admin-ws-person">
                        <div className="sc-admin-ws-avatar">
                          {member.user?.avatar ? (
                            <img src={getAssetUrl(member.user.avatar)} alt="" />
                          ) : (
                            (member.user?.name || "U").charAt(0).toUpperCase()
                          )}
                        </div>

                        <div>
                          <strong>
                            {member.user?.name || "Unavailable user"}
                          </strong>

                          <small>{member.user?.email}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      {member.role === "leader" ? "Team leader" : member.role}
                    </td>

                    <td>
                      <span className={`sc-admin-ws-status ${member.status}`}>
                        {member.status.replace(/_/g, " ")}
                      </span>

                      {member.leaveReason &&
                        member.status === "leave_requested" && (
                          <small>{member.leaveReason}</small>
                        )}
                    </td>

                    <td>{formatDate(member.joinedAt)}</td>

                    <td>
                      {isOwner
                        ? "Owner exemption"
                        : member.membershipLocked
                          ? "Locked"
                          : "Released"}
                    </td>

                    <td>
                      {canRemove ? (
                        <button
                          className="sc-admin-ws-button danger"
                          disabled={Boolean(busyId)}
                          onClick={() => handleRemove(member)}
                        >
                          {busyId === userId ? "Removing..." : "Remove"}
                        </button>
                      ) : (
                        <span className="sc-admin-ws-muted">
                          {isOwner ? "Protected" : "—"}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}

              {visibleMembers.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="sc-admin-ws-empty">
                      No matching members found.
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
