import React, { useState, useRef } from "react";

import { UserPlus, X, RefreshCw } from "lucide-react";

import {
  appointTeamLeader,
  removeWorkspaceMember,
} from "../../services/teamService";

import { getReceivedApplications } from "../../services/jobService";

import { addWorkspaceMember } from "../../services/workspaceService";

import { getErrorMessage, getAssetUrl } from "../../services/api";

const getId = (value) => String(value?._id || value?.id || value || "");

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

  // Add member states
  const [applicants, setApplicants] = useState([]);
  const [applicantSearch, setApplicantSearch] = useState("");
  const [selectedApplication, setSelectedApplication] = useState("");

  const [loadingApplicants, setLoadingApplicants] = useState(false);

  const [applicantError, setApplicantError] = useState("");

  const dialogRef = useRef(null);
  const actionRef = useRef(false);
  const applicantRequestRef = useRef(0);

  const isOwner = myRole === "owner";

  const ownerId = getId(workspace.owner);
  const leaderId = getId(workspace.teamLeader);

  const canAddMembers = isOwner && workspace.status === "active";

  // Existing workspace members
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

  // Existing member IDs
  const memberIds = new Set(
    members
      .filter((member) => ["active", "leave_requested"].includes(member.status))
      .map((member) => getId(member.user)),
  );

  // Accepted applicants from the same company
  const eligibleApplicants = applicants.filter(
    (application) =>
      application.status === "accepted" &&
      !application.workspace &&
      getId(application.company) === getId(workspace.company) &&
      getId(application.applicant) &&
      getId(application.applicant) !== ownerId &&
      !memberIds.has(getId(application.applicant)),
  );

  const visibleApplicants = eligibleApplicants.filter((application) => {
    const applicant = application.applicant || {};

    const text = [
      applicant.name,
      applicant.email,
      applicant.title,
      application.job?.title,
      ...(Array.isArray(applicant.skills) ? applicant.skills : []),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return text.includes(applicantSearch.trim().toLowerCase());
  });

  // Load accepted applicants
  const loadApplicants = async () => {
    if (!canAddMembers) return;

    const requestId = ++applicantRequestRef.current;

    setLoadingApplicants(true);
    setApplicantError("");
    setSelectedApplication("");

    try {
      const records = await getReceivedApplications();

      if (requestId !== applicantRequestRef.current) {
        return;
      }

      setApplicants(Array.isArray(records) ? records : []);
    } catch (err) {
      if (requestId !== applicantRequestRef.current) {
        return;
      }

      setApplicants([]);

      setApplicantError(
        getErrorMessage(err, "Unable to load accepted applicants."),
      );
    } finally {
      if (requestId === applicantRequestRef.current) {
        setLoadingApplicants(false);
      }
    }
  };

  // Open Add Member popup
  const openAddMember = () => {
    if (!canAddMembers || busy || actionRef.current) {
      return;
    }

    setApplicants([]);
    setApplicantSearch("");
    setSelectedApplication("");
    setApplicantError("");
    setError("");
    setSuccess("");

    if (!dialogRef.current?.open) {
      dialogRef.current?.showModal();
    }

    loadApplicants();
  };

  // Close popup
  const closeAddMember = () => {
    if (actionRef.current) return;

    dialogRef.current?.close();
  };

  const resetApplicantDialog = () => {
    applicantRequestRef.current += 1;

    setApplicants([]);
    setApplicantSearch("");
    setSelectedApplication("");
    setApplicantError("");
    setLoadingApplicants(false);
  };

  // Add selected applicant
  const handleAddMember = async (event) => {
    event.preventDefault();

    if (!canAddMembers || busy || actionRef.current || loadingApplicants) {
      return;
    }

    const application = eligibleApplicants.find(
      (item) => getId(item) === selectedApplication,
    );

    if (!application) {
      setApplicantError("Please select an available applicant.");

      return;
    }

    actionRef.current = true;

    setBusy(true);
    setApplicantError("");
    setError("");
    setSuccess("");

    try {
      await addWorkspaceMember(workspace._id, application._id);

      const applicantName = application.applicant?.name || "Applicant";

      dialogRef.current?.close();

      setSuccess(`${applicantName} added to the workspace successfully.`);

      try {
        await onRefresh?.();
      } catch {
        setError(
          "Member added. Refresh the workspace to see the updated team.",
        );
      }
    } catch (err) {
      setApplicantError(getErrorMessage(err, "Unable to add this applicant."));
    } finally {
      actionRef.current = false;
      setBusy(false);
    }
  };

  // Existing member management actions
  const runAction = async (action, message) => {
    if (busy || actionRef.current) return;

    actionRef.current = true;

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
      actionRef.current = false;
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

        <div className="sc-ws-member-toolbar">
          <input
            type="search"
            placeholder="Search members..."
            aria-label="Search members"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          {canAddMembers && (
            <button
              type="button"
              className="sc-ws-button sc-ws-add-button"
              disabled={busy}
              onClick={openAddMember}
            >
              <UserPlus size={17} />
              Add Member
            </button>
          )}
        </div>
      </header>

      {error && (
        <div className="sc-ws-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="sc-ws-success" role="status">
          {success}
        </div>
      )}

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

                    <p>{user.title || "Team member"}</p>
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

      {/* Add Member popup */}
      {canAddMembers && (
        <dialog
          ref={dialogRef}
          className="sc-ws-add-dialog"
          aria-labelledby="sc-ws-add-title"
          onClose={resetApplicantDialog}
          onCancel={(event) => {
            if (actionRef.current) {
              event.preventDefault();
            }
          }}
        >
          <form onSubmit={handleAddMember}>
            <header className="sc-ws-dialog-header">
              <div>
                <h2 id="sc-ws-add-title">Add team member</h2>

                <p>Select an accepted applicant to add to {workspace.name}.</p>
              </div>

              <button
                type="button"
                className="sc-ws-dialog-close"
                aria-label="Close add member popup"
                disabled={busy}
                onClick={closeAddMember}
              >
                <X size={21} />
              </button>
            </header>

            <div className="sc-ws-dialog-body">
              <div className="sc-ws-member-toolbar">
                <input
                  type="search"
                  placeholder="Search accepted applicants..."
                  aria-label="Search accepted applicants"
                  value={applicantSearch}
                  disabled={busy}
                  onChange={(event) => setApplicantSearch(event.target.value)}
                />

                <button
                  type="button"
                  className="sc-ws-button secondary"
                  disabled={busy || loadingApplicants}
                  onClick={loadApplicants}
                >
                  <RefreshCw size={16} />
                  Refresh
                </button>
              </div>

              {applicantError && (
                <div className="sc-ws-error" role="alert">
                  {applicantError}
                </div>
              )}

              {loadingApplicants ? (
                <div className="sc-ws-empty">
                  Loading accepted applicants...
                </div>
              ) : visibleApplicants.length === 0 ? (
                <div className="sc-ws-empty">
                  {eligibleApplicants.length === 0
                    ? "No unassigned accepted applicants available."
                    : "No matching applicants found."}
                </div>
              ) : (
                <div className="sc-ws-applicant-list">
                  {visibleApplicants.map((application) => {
                    const applicant = application.applicant || {};

                    const applicationId = getId(application);

                    const selected = selectedApplication === applicationId;

                    return (
                      <label
                        key={applicationId}
                        className={
                          "sc-ws-applicant-option" +
                          (selected ? " selected" : "")
                        }
                      >
                        <div className="sc-ws-avatar">
                          {applicant.avatar ? (
                            <img src={getAssetUrl(applicant.avatar)} alt="" />
                          ) : (
                            (applicant.name || "U").charAt(0).toUpperCase()
                          )}
                        </div>

                        <div className="sc-ws-applicant-info">
                          <strong>{applicant.name || "Applicant"}</strong>

                          <span>
                            {application.job?.title || "Job applicant"}
                          </span>

                          {applicant.email && <span>{applicant.email}</span>}

                          <span className="sc-ws-tag active">Accepted</span>
                        </div>

                        <input
                          type="radio"
                          name="applicationId"
                          value={applicationId}
                          checked={selected}
                          disabled={busy}
                          onChange={() => setSelectedApplication(applicationId)}
                        />
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            <footer className="sc-ws-dialog-footer">
              <button
                type="button"
                className="sc-ws-button secondary"
                disabled={busy}
                onClick={closeAddMember}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="sc-ws-button sc-ws-add-button"
                disabled={
                  busy ||
                  loadingApplicants ||
                  !selectedApplication ||
                  !eligibleApplicants.some(
                    (item) => getId(item) === selectedApplication,
                  )
                }
              >
                <UserPlus size={17} />

                {busy ? "Adding member..." : "Add Member"}
              </button>
            </footer>
          </form>
        </dialog>
      )}
    </section>
  );
}
