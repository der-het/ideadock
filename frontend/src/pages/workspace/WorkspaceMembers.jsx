import React, { useState } from "react";

import {
  appointTeamLeader,
  removeWorkspaceMember,
} from "../../services/teamService";

import { getErrorMessage, getAssetUrl } from "../../services/api";

const getId = (value) => String(value?._id || value || "");

export default function WorkspaceMembers({
  workspace,
  members = [],
  myRole,
  onRefresh,
}) {
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isOwner = myRole === "owner";

  const ownerId = getId(workspace.owner);

  const leaderId = getId(workspace.teamLeader);

  const visibleMembers = members.filter((member) => {
    if (!["active", "leave_requested"].includes(member.status)) {
      return false;
    }

    const user = member.user || {};

    const text = [
      user.name,
      user.title,
      ...(Array.isArray(user.skills) ? user.skills : []),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return text.includes(search.trim().toLowerCase());
  });

  const runAction = async (action, message) => {
    if (busy) return;

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await action();

      setSuccess(message);

      await onRefresh?.();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const makeLeader = async (member) => {
    const userId = getId(member.user);

    if (!userId || userId === leaderId) {
      return;
    }

    const confirmed = window.confirm(
      `Appoint ${member.user?.name || "this member"} as team leader?`,
    );

    if (!confirmed) return;

    await runAction(
      () => appointTeamLeader(workspace._id, userId),
      "Team leader updated.",
    );
  };

  const removeMember = async (member) => {
    const userId = getId(member.user);

    if (!userId || userId === ownerId) {
      return;
    }

    const confirmed = window.confirm(
      `Remove ${
        member.user?.name || "this member"
      } from the workspace? Their workspace access will be revoked.`,
    );

    if (!confirmed) return;

    await runAction(
      () => removeWorkspaceMember(workspace._id, userId),
      "Member removed successfully.",
    );
  };

  return (
    <section>
      <header className="sc-ws-section-header">
        <div>
          <h2>Team members</h2>

          <p>View your team and workspace roles.</p>
        </div>

        <input
          type="search"
          placeholder="Search members..."
          aria-label="Search members"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </header>

      {error && (
        <div className="sc-ws-error" role="alert">
          {error}
        </div>
      )}

      {success && <div className="sc-ws-success">{success}</div>}

      {isOwner && leaderId !== ownerId && (
        <article className="sc-ws-panel">
          <h3>Leadership management</h3>

          <p>You can resume the team leader position at any time.</p>

          <button
            className="sc-ws-button secondary"
            disabled={busy}
            onClick={() =>
              runAction(
                () => appointTeamLeader(workspace._id, ownerId),
                "You are now the team leader.",
              )
            }
          >
            Resume team leadership
          </button>
        </article>
      )}

      {visibleMembers.length === 0 ? (
        <div className="sc-ws-empty">No matching members found.</div>
      ) : (
        <div className="sc-ws-member-grid">
          {visibleMembers.map((member) => {
            const user = member.user || {};
            const userId = getId(user);

            const isMemberOwner = userId === ownerId;

            const isMemberLeader = userId === leaderId;

            return (
              <article className="sc-ws-member-card" key={member._id}>
                <div className="sc-ws-member-top">
                  <div className="sc-ws-avatar">
                    {user.avatar ? (
                      <img src={getAssetUrl(user.avatar)} alt="" />
                    ) : (
                      (user.name || "U").charAt(0).toUpperCase()
                    )}
                  </div>

                  <div>
                    <h3>{user.name || "Member"}</h3>

                    <p>{user.title || "Startup team member"}</p>
                  </div>
                </div>

                <div className="sc-ws-tags">
                  <span className="sc-ws-tag">
                    {isMemberOwner
                      ? "Owner"
                      : isMemberLeader
                        ? "Team leader"
                        : "Member"}
                  </span>

                  {isMemberOwner && isMemberLeader && (
                    <span className="sc-ws-tag">Team leader</span>
                  )}

                  {member.status === "leave_requested" && (
                    <span className="sc-ws-tag warning">Leave requested</span>
                  )}
                </div>

                {user.location && (
                  <p className="sc-ws-muted">{user.location}</p>
                )}

                <div className="sc-ws-tags">
                  {(Array.isArray(user.skills) ? user.skills : []).map(
                    (skill, index) => (
                      <span key={`${skill}-${index}`} className="sc-ws-skill">
                        {skill}
                      </span>
                    ),
                  )}
                </div>

                {isOwner && !isMemberOwner && (
                  <div className="sc-ws-actions">
                    {!isMemberLeader && member.status === "active" && (
                      <button
                        className="sc-ws-button secondary"
                        disabled={busy}
                        onClick={() => makeLeader(member)}
                      >
                        Make leader
                      </button>
                    )}

                    <button
                      className="sc-ws-button danger"
                      disabled={busy}
                      onClick={() => removeMember(member)}
                    >
                      Remove member
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
