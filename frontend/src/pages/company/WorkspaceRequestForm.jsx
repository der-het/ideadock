import React, { useState } from "react";

import { requestWorkspace } from "../../services/workspaceService";

import { getErrorMessage } from "../../services/api";

import "./Company.css";

export default function WorkspaceRequestForm({
  company,
  applications = [],
  onSuccess,
  onCancel,
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [selected, setSelected] = useState([]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const eligibleApplications = applications.filter(
    (application) =>
      application.status === "accepted" && !application.workspace,
  );

  const toggleApplication = (application) => {
    const applicantId = application.applicant?._id || application.applicant;

    setSelected((previous) => {
      if (previous.includes(application._id)) {
        return previous.filter((id) => id !== application._id);
      }

      const sameApplicantIds = eligibleApplications
        .filter(
          (item) =>
            String(item.applicant?._id || item.applicant) ===
            String(applicantId),
        )
        .map((item) => item._id);

      return [
        ...previous.filter((id) => !sameApplicantIds.includes(id)),
        application._id,
      ];
    });
  };

  const submit = async (event) => {
    event.preventDefault();

    if (saving) return;

    setError("");

    if (!name.trim()) {
      setError("Workspace name is required.");
      return;
    }

    if (selected.length === 0) {
      setError("Select at least one accepted applicant.");

      return;
    }

    setSaving(true);

    try {
      const workspace = await requestWorkspace({
        companyId: company._id,
        name: name.trim(),
        description: description.trim(),
        applicationIds: selected,
      });

      onSuccess?.(workspace);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="sc-company-panel">
      <h2>Request a new workspace</h2>

      <p className="sc-company-muted">
        Your workspace will become available after administrator approval.
      </p>

      <form className="sc-company-form" onSubmit={submit}>
        <label htmlFor="workspace-name">Workspace name</label>

        <input
          id="workspace-name"
          value={name}
          maxLength={100}
          required
          placeholder="Product Development Team"
          onChange={(event) => setName(event.target.value)}
        />

        <label htmlFor="workspace-description">Workspace description</label>

        <textarea
          id="workspace-description"
          rows={4}
          maxLength={2000}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Describe your team's responsibilities..."
        />

        <div className="sc-company-section-title">
          <h3>Select team members</h3>

          <span>{selected.length} selected</span>
        </div>

        {eligibleApplications.length === 0 ? (
          <div className="sc-company-empty">
            No accepted, unassigned applicants are available.
          </div>
        ) : (
          <div className="sc-company-candidates">
            {eligibleApplications.map((application) => (
              <label
                key={application._id}
                className={
                  "sc-company-candidate " +
                  (selected.includes(application._id) ? "selected" : "")
                }
              >
                <input
                  type="checkbox"
                  checked={selected.includes(application._id)}
                  disabled={saving}
                  onChange={() => toggleApplication(application)}
                />

                <div className="sc-company-avatar">
                  {(application.applicant?.name || "U").charAt(0).toUpperCase()}
                </div>

                <div className="sc-company-candidate-info">
                  <strong>{application.applicant?.name || "Applicant"}</strong>

                  <span>{application.job?.title || "Team member"}</span>
                </div>
              </label>
            ))}
          </div>
        )}

        <div className="sc-company-notice">
          You will initially be the workspace owner and team leader. You can
          appoint another team leader after approval.
        </div>

        {error && <div className="sc-company-error">{error}</div>}

        <div className="sc-company-actions">
          <button
            type="button"
            className="sc-company-button secondary"
            disabled={saving}
            onClick={onCancel}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="sc-company-button"
            disabled={saving || selected.length === 0}
          >
            {saving ? "Submitting..." : "Request admin approval"}
          </button>
        </div>
      </form>
    </section>
  );
}
