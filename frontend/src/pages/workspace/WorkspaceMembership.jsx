import React, { useState } from "react";

import { LogOut, Users, ShieldCheck, Clock3 } from "lucide-react";

import {
  requestWorkspaceLeave,
  reviewWorkspaceLeave,
} from "../../services/teamService";

import { getErrorMessage } from "../../services/api";

const getId = (value) => String(value?._id || value?.id || value || "");

export default function WorkspaceMembership({
  workspace,
  members = [],
  myRole,
  currentUserId,
  onRefresh,
  onExit,
}) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isOwner =
    myRole === "owner" || getId(workspace.owner) === getId(currentUserId);

  const membership = members.find(
    (member) => getId(member.user) === getId(currentUserId),
  );

  const pendingRequests = members.filter(
    (member) => member.status === "leave_requested",
  );

  const handleRequest = async (event) => {
    event.preventDefault();

    if (busy || isOwner) return;

    if (!reason.trim()) {
      setError("Enter your reason for leaving.");
      return;
    }

    if (!window.confirm("Submit a request to leave this workspace?")) {
      return;
    }

    setBusy("request");
    setError("");
    setSuccess("");

    try {
      await requestWorkspaceLeave(workspace._id, reason.trim());

      setReason("");

      setSuccess(
        "Leave request submitted. The workspace owner must review it.",
      );

      await onRefresh?.();
    } catch (error) {
      setError(getErrorMessage(error, "Unable to submit leave request."));
    } finally {
      setBusy("");
    }
  };

  const handleReview = async (member, decision) => {
    if (!isOwner || busy) return;

    const approved = decision === "approve";

    if (
      !window.confirm(
        approved
          ? "Approve this member's departure?"
          : "Reject this leave request?",
      )
    ) {
      return;
    }

    const userId = getId(member.user);

    setBusy(userId);
    setError("");
    setSuccess("");

    try {
      await reviewWorkspaceLeave(workspace._id, userId, decision);

      setSuccess(
        approved ? "Member departure approved." : "Leave request rejected.",
      );

      await onRefresh?.();
    } catch (error) {
      setError(getErrorMessage(error, "Unable to review leave request."));
    } finally {
      setBusy("");
    }
  };

  return (
    <section className="sc-ws-panel">
      <div className="sc-ws-section-heading">
        <div>
          <h2>Workspace membership</h2>

          <p>Manage membership and departure requests.</p>
        </div>

        <Users size={24} />
      </div>

      {error && <div className="sc-ws-error">{error}</div>}

      {success && <div className="sc-ws-success">{success}</div>}

      {isOwner ? (
        <>
          <div className="sc-ws-notice">
            <ShieldCheck size={22} />

            <div>
              <strong>Workspace owner</strong>

              <p>
                You can approve or reject member departure requests. Approved
                members are released from this workspace.
              </p>
            </div>
          </div>

          <h3 style={{ marginTop: 24 }}>
            Pending departure requests ({pendingRequests.length})
          </h3>

          {pendingRequests.length === 0 ? (
            <div className="sc-ws-empty">No pending leave requests.</div>
          ) : (
            pendingRequests.map((member) => (
              <article
                className="sc-ws-panel"
                key={member._id}
                style={{ marginTop: 16 }}
              >
                <h3>{member.user?.name || "Team member"}</h3>

                <p>{member.user?.email}</p>

                <p style={{ marginTop: 12 }}>
                  <strong>Reason:</strong>{" "}
                  {member.leaveReason || "No reason provided."}
                </p>

                {member.leaveRequestedAt && (
                  <p>
                    Requested on{" "}
                    {new Date(member.leaveRequestedAt).toLocaleDateString()}
                  </p>
                )}

                <div className="sc-ws-actions" style={{ marginTop: 16 }}>
                  <button
                    className="sc-ws-button"
                    disabled={Boolean(busy)}
                    onClick={() => handleReview(member, "approve")}
                  >
                    Approve departure
                  </button>

                  <button
                    className="sc-ws-button secondary"
                    disabled={Boolean(busy)}
                    onClick={() => handleReview(member, "reject")}
                  >
                    Reject request
                  </button>
                </div>
              </article>
            ))
          )}
        </>
      ) : membership?.status === "leave_requested" ? (
        <div className="sc-ws-notice">
          <Clock3 size={25} />

          <div>
            <h3>Departure request pending</h3>

            <p>Your request is awaiting approval from the workspace owner.</p>

            <p>
              You remain a workspace member until your departure is approved.
            </p>

            {membership.leaveReason && <p>Reason: {membership.leaveReason}</p>}
          </div>
        </div>
      ) : membership?.status === "active" ? (
        <form className="sc-ws-form" onSubmit={handleRequest}>
          <div className="sc-ws-notice">
            <LogOut size={22} />

            <div>
              <h3>Request to leave workspace</h3>

              <p>
                Your workspace owner must approve your departure before you can
                join another workspace.
              </p>
            </div>
          </div>

          <label>
            Reason for leaving
            <textarea
              rows={5}
              maxLength={1000}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Explain why you want to leave..."
              required
            />
          </label>

          <small>{reason.length}/1000</small>

          <div className="sc-ws-actions">
            <button
              className="sc-ws-button danger"
              type="submit"
              disabled={Boolean(busy)}
            >
              {busy ? "Submitting..." : "Request departure"}
            </button>
          </div>
        </form>
      ) : (
        <div className="sc-ws-notice">
          <p>You do not have an active membership in this workspace.</p>

          <button className="sc-ws-button" onClick={onExit}>
            Return to workspaces
          </button>
        </div>
      )}
    </section>
  );
}
