import React, { useEffect, useState, useCallback } from "react";

import { Link, useParams } from "react-router-dom";

import { getCompanyById, updateCompany } from "../../services/workspaceService";

import { getReceivedApplications } from "../../services/jobService";

import { getErrorMessage } from "../../services/api";

import WorkspaceRequestForm from "./WorkspaceRequestForm";

import "./Company.css";

export default function CompanyDetails() {
  const { id } = useParams();

  const [company, setCompany] = useState(null);
  const [workspaces, setWorkspaces] = useState([]);

  const [applications, setApplications] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showRequest, setShowRequest] = useState(false);

  const [editing, setEditing] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    website: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [companyData, applicationData] = await Promise.all([
        getCompanyById(id),
        getReceivedApplications({
          status: "accepted",
        }),
      ]);

      const currentCompany = companyData.company;

      if (!currentCompany) {
        throw new Error("Company not found");
      }

      setCompany(currentCompany);

      setWorkspaces(companyData.workspaces || []);

      const startupId = currentCompany.startup?._id || currentCompany.startup;

      setApplications(
        (applicationData || []).filter(
          (application) =>
            String(application.startup?._id || application.startup) ===
            String(startupId),
        ),
      );

      setForm({
        name: currentCompany.name || "",
        description: currentCompany.description || "",
        website: currentCompany.website || "",
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    setCompany(null);
    setShowRequest(false);
    setEditing(false);
    setSuccess("");

    loadData();
  }, [loadData]);

  const occupiedWorkspaces = workspaces.filter((workspace) =>
    workspace.occupiesSlot !== undefined
      ? workspace.occupiesSlot
      : ["pending", "active", "suspended"].includes(workspace.status),
  );

  const occupiedSlots = occupiedWorkspaces.length;

  const eligibleApplications = applications.filter(
    (application) =>
      application.status === "accepted" && !application.workspace,
  );

  const canRequest =
    company?.status === "active" &&
    occupiedSlots < 2 &&
    eligibleApplications.length > 0;

  const saveCompany = async (event) => {
    event.preventDefault();

    if (saving) return;

    setError("");

    if (!form.name.trim()) {
      setError("Company name is required.");
      return;
    }

    if (form.website.trim()) {
      try {
        const url = new URL(form.website.trim());

        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error("Invalid URL");
        }
      } catch {
        setError("Enter a valid website URL.");
        return;
      }
    }

    setSaving(true);

    try {
      await updateCompany(id, {
        name: form.name.trim(),
        description: form.description.trim(),
        website: form.website.trim(),
      });

      setEditing(false);
      setSuccess("Company updated.");

      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleWorkspaceCreated = async () => {
    setShowRequest(false);

    setSuccess("Workspace request submitted for administrator approval.");

    await loadData();
  };

  if (loading) {
    return <div className="sc-company-empty">Loading company...</div>;
  }

  if (!company) {
    return (
      <main className="sc-company-page">
        <div className="sc-company-error">{error || "Company not found"}</div>

        <Link to="/companies" className="sc-company-button">
          Back to companies
        </Link>
      </main>
    );
  }

  return (
    <main className="sc-company-page">
      <Link to="/companies" className="sc-company-back">
        ← My companies
      </Link>

      <header className="sc-company-header">
        <div>
          <span className="sc-company-eyebrow">COMPANY DASHBOARD</span>

          <h1>{company.name}</h1>

          <p>{company.description}</p>
        </div>

        <button
          className="sc-company-button secondary"
          onClick={() => setEditing((previous) => !previous)}
        >
          Edit company
        </button>
      </header>

      {error && <div className="sc-company-error">{error}</div>}

      {success && <div className="sc-company-success">{success}</div>}

      <section className="sc-company-stats">
        <div className="sc-company-stat">
          <span>Workspace slots</span>

          <strong>{occupiedSlots}/2</strong>

          <progress max={2} value={occupiedSlots} />
        </div>

        <div className="sc-company-stat">
          <span>Active workspaces</span>

          <strong>
            {
              workspaces.filter((workspace) => workspace.status === "active")
                .length
            }
          </strong>
        </div>

        <div className="sc-company-stat">
          <span>Unassigned applicants</span>

          <strong>{eligibleApplications.length}</strong>
        </div>
      </section>

      {editing && (
        <section className="sc-company-panel">
          <h2>Edit company details</h2>

          <form className="sc-company-form" onSubmit={saveCompany}>
            <label htmlFor="edit-company-name">Company name</label>

            <input
              id="edit-company-name"
              value={form.name}
              maxLength={150}
              required
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  name: event.target.value,
                }))
              }
            />

            <label htmlFor="edit-company-description">Description</label>

            <textarea
              id="edit-company-description"
              rows={5}
              maxLength={5000}
              value={form.description}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  description: event.target.value,
                }))
              }
            />

            <label htmlFor="edit-company-website">Website</label>

            <input
              id="edit-company-website"
              type="url"
              value={form.website}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  website: event.target.value,
                }))
              }
            />

            <div className="sc-company-actions">
              <button
                type="button"
                className="sc-company-button secondary"
                disabled={saving}
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>

              <button
                className="sc-company-button"
                type="submit"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </section>
      )}

      <div className="sc-company-section-title">
        <h2>Company workspaces</h2>

        <button
          className="sc-company-button"
          disabled={!canRequest}
          onClick={() => setShowRequest(true)}
        >
          + Request workspace
        </button>
      </div>

      {occupiedSlots >= 2 && (
        <div className="sc-company-notice">
          Your company has reached the maximum of two occupied workspace slots.
        </div>
      )}

      {eligibleApplications.length === 0 && occupiedSlots < 2 && (
        <div className="sc-company-notice">
          Accept at least one applicant before requesting a workspace.
          <Link to="/received-applications"> View applicants</Link>
        </div>
      )}

      {showRequest && canRequest && (
        <WorkspaceRequestForm
          company={company}
          applications={eligibleApplications}
          onSuccess={handleWorkspaceCreated}
          onCancel={() => setShowRequest(false)}
        />
      )}

      <section className="sc-company-grid">
        {[1, 2].map((slot) => {
          const workspace = occupiedWorkspaces.find(
            (item) => Number(item.slot) === slot,
          );

          return workspace ? (
            <article className="sc-company-card" key={slot}>
              <div className="sc-company-card-top">
                <span className="sc-company-muted">Workspace slot {slot}</span>

                <span className={"sc-company-status " + workspace.status}>
                  {workspace.status}
                </span>
              </div>

              <h2>{workspace.name}</h2>

              <p className="sc-company-description">{workspace.description}</p>

              {workspace.status === "active" ? (
                <Link
                  to={`/workspaces/${workspace._id}`}
                  className="sc-company-button full"
                >
                  Open workspace
                </Link>
              ) : (
                <div className="sc-company-notice">
                  {workspace.status === "pending"
                    ? "Awaiting administrator approval."
                    : "Workspace currently suspended."}
                </div>
              )}
            </article>
          ) : (
            <article className="sc-company-card empty-slot" key={slot}>
              <div className="sc-company-logo">+</div>

              <h2>Workspace slot {slot}</h2>

              <p>Available for a new team.</p>

              <button
                className="sc-company-button secondary"
                disabled={!canRequest}
                onClick={() => setShowRequest(true)}
              >
                Request workspace
              </button>
            </article>
          );
        })}
      </section>

      <div className="sc-company-section-title">
        <h2>Workspace history</h2>
      </div>

      {workspaces.length === 0 ? (
        <div className="sc-company-empty">No workspace requests yet.</div>
      ) : (
        <section className="sc-company-history">
          {workspaces.map((workspace) => (
            <article className="sc-company-panel" key={workspace._id}>
              <div className="sc-company-card-top">
                <h3>{workspace.name}</h3>

                <span className={"sc-company-status " + workspace.status}>
                  {workspace.status}
                </span>
              </div>

              <p className="sc-company-muted">
                Requested on{" "}
                {new Date(workspace.createdAt).toLocaleDateString()}
              </p>

              {workspace.adminNote && (
                <div className="sc-company-notice">
                  Administrator note: {workspace.adminNote}
                </div>
              )}
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
