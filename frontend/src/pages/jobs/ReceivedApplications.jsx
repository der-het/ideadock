import React, { useEffect, useState, useCallback, useRef } from "react";

import { Link, useSearchParams } from "react-router-dom";

import {
  Users,
  UserRound,
  Search,
  RefreshCw,
  ExternalLink,
} from "lucide-react";

import { useApp } from "../../context/AppContext";

import {
  getReceivedApplications,
  reviewApplication,
  getMyJobs,
  getJobCompanyName,
} from "../../services/jobService";

import { getErrorMessage, getAssetUrl } from "../../services/api";
import {
  getMyWorkspaces,
  addWorkspaceMember,
} from "../../services/workspaceService";
import "../company/IndependentCompany.css";

const getId = (value) => String(value?._id || value?.id || value || "");

const safeUrl = (value) => {
  try {
    const url = new URL(value);

    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
};

export default function ReceivedApplications() {
  const { currentUser } = useApp();

  const [searchParams] = useSearchParams();

  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [workspaces, setWorkspaces] = useState([]);
  const [jobFilter, setJobFilter] = useState(
    searchParams.get("jobId") || "all",
  );

  const [statusFilter, setStatusFilter] = useState("all");

  const [search, setSearch] = useState("");
  const [notes, setNotes] = useState({});

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const versionRef = useRef(0);

  const isCompany = currentUser?.role === "company";

  const canReview =
    currentUser?.role === "user" ||
    (isCompany && currentUser.verificationStatus === "approved");

  const loadData = useCallback(async () => {
    const version = ++versionRef.current;

    setLoading(true);
    setError("");

    try {
      const [records, jobRecords] = await Promise.all([
        getReceivedApplications(),
        getMyJobs(),
      ]);

      if (version !== versionRef.current) return;

      setApplications(records);
      setJobs(jobRecords);
    } catch (error) {
      if (version !== versionRef.current) return;

      setApplications([]);
      setJobs([]);

      setError(getErrorMessage(error, "Unable to load received applications."));
    } finally {
      if (version === versionRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadData();

    return () => {
      versionRef.current += 1;
    };
  }, [loadData, currentUser?._id]);

  const handleReview = async (application, status) => {
    if (busyId || !canReview || application.status !== "pending") {
      return;
    }

    const confirmed = window.confirm(
      `${status === "accepted" ? "Accept" : "Reject"} this application?`,
    );

    if (!confirmed) return;

    setBusyId(application._id);
    setError("");
    setSuccess("");

    try {
      await reviewApplication(
        application._id,
        status,
        (notes[application._id] || "").trim(),
      );

      setSuccess(`Application ${status} successfully.`);

      setNotes((previous) => ({
        ...previous,
        [application._id]: "",
      }));

      await loadData();
    } catch (error) {
      setError(getErrorMessage(error, "Unable to review application."));
    } finally {
      setBusyId("");
    }
  };

  const handleAddMember = async (event, application) => {
    event.preventDefault();

    if (
      busyId ||
      loading ||
      !isCompany ||
      !canReview ||
      application.status !== "accepted" ||
      application.workspace
    ) {
      return;
    }

    const formData = new FormData(event.currentTarget);

    const workspaceId = String(formData.get("workspaceId") || "");

    const workspace = workspaces.find(
      (item) =>
        getId(item) === workspaceId &&
        item.status === "active" &&
        getId(item.owner) === getId(currentUser) &&
        getId(item.company) === getId(application.company),
    );

    if (!workspace) {
      setError("Please select a valid active workspace.");
      return;
    }

    const applicantName = application.applicant?.name || "Applicant";

    const confirmed = window.confirm(
      `Add ${applicantName} to ${workspace.name}?`,
    );

    if (!confirmed) return;

    setBusyId(application._id);
    setError("");
    setSuccess("");

    try {
      await addWorkspaceMember(workspaceId, application._id);

      setApplications((previous) =>
        previous.map((item) =>
          getId(item) === getId(application)
            ? {
                ...item,
                workspace: {
                  _id: workspaceId,
                  name: workspace.name,
                  status: workspace.status,
                },
              }
            : item,
        ),
      );

      setSuccess(`${applicantName} added to ${workspace.name} successfully.`);

      await loadData();
    } catch (error) {
      setError(getErrorMessage(error, "Unable to add applicant to workspace."));
    } finally {
      setBusyId("");
    }
  };

  const filtered = applications.filter((application) => {
    const applicant = application.applicant || {};
    const job = application.job || {};

    const matchesJob = jobFilter === "all" || getId(job) === jobFilter;

    const matchesStatus =
      statusFilter === "all" || application.status === statusFilter;

    const text = [
      applicant.name,
      applicant.email,
      applicant.title,
      job.title,
      ...(applicant.skills || []),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return (
      matchesJob && matchesStatus && text.includes(search.trim().toLowerCase())
    );
  });

  const stats = [
    {
      label: "Total applicants",
      value: applications.length,
    },
    {
      label: "Pending",
      value: applications.filter((item) => item.status === "pending").length,
    },
    {
      label: "Accepted",
      value: applications.filter((item) => item.status === "accepted").length,
    },
    {
      label: "Ready for workspace",
      value: applications.filter(
        (item) => item.status === "accepted" && !item.workspace,
      ).length,
    },
  ];

  return (
    <main className="ic-page">
      <Link
        className="ic-text-link"
        to={isCompany ? "/company/dashboard" : "/dashboard"}
      >
        ← Back to dashboard
      </Link>

      <header className="ic-dashboard-header">
        <div>
          <span className="ic-eyebrow">TALENT MANAGEMENT</span>

          <h1>Received applications</h1>

          <p className="ic-muted">Review applicants and build your team.</p>
        </div>

        <div className="ic-actions">
          <button
            className="ic-button ic-button-secondary"
            onClick={loadData}
            disabled={loading || Boolean(busyId)}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <Link
            to={isCompany ? "/company/dashboard" : "/dashboard"}
            className="ic-button"
          >
            Manage company
          </Link>
        </div>
      </header>

      {error && <div className="ic-alert ic-alert-error">{error}</div>}

      {success && <div className="ic-alert ic-alert-success">{success}</div>}

      {!canReview && (
        <div className="ic-alert">
          Company verification is required before reviewing applicants.
        </div>
      )}

      <section className="ic-stats">
        {stats.map((stat) => (
          <article key={stat.label} className="ic-stat">
            <Users size={22} />
            <strong>{stat.value}</strong>
            <span>{stat.label}</span>
          </article>
        ))}
      </section>

      <section className="ic-panel" style={{ marginTop: 24 }}>
        <div className="ic-form ic-form-grid">
          <label>
            <span>
              <Search size={16} style={{ display: "inline" }} /> Search
              applicants
            </span>

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Name, job or skill..."
            />
          </label>

          <label>
            Job listing
            <select
              value={jobFilter}
              onChange={(event) => setJobFilter(event.target.value)}
            >
              <option value="all">All jobs</option>

              {jobs.map((job) => (
                <option key={job._id} value={job._id}>
                  {job.title}
                </option>
              ))}
            </select>
          </label>

          <label>
            Application status
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
              <option value="withdrawn">Withdrawn</option>
            </select>
          </label>
        </div>
      </section>

      <section style={{ marginTop: 24 }}>
        {loading ? (
          <div className="ic-empty">Loading applicants...</div>
        ) : filtered.length === 0 ? (
          <div className="ic-panel ic-empty">
            <Users size={38} />

            <h3>No applications found</h3>

            <p>
              Applications will appear here when individuals apply for your job
              listings.
            </p>
          </div>
        ) : (
          filtered.map((application) => {
            const applicant = application.applicant || {};

            const job = application.job || {};

            const portfolio = safeUrl(application.portfolioUrl);

            return (
              <article
                className="ic-panel"
                key={application._id}
                style={{ marginBottom: 20 }}
              >
                <div className="ic-section-heading">
                  <div className="ic-company-heading">
                    <div className="ic-company-logo">
                      {applicant.avatar ? (
                        <img
                          src={getAssetUrl(applicant.avatar)}
                          alt=""
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            borderRadius: 12,
                          }}
                        />
                      ) : (
                        <UserRound size={27} />
                      )}
                    </div>

                    <div>
                      <h3>{applicant.name || "Applicant"}</h3>

                      <p className="ic-muted">
                        {applicant.title || "Individual"}
                      </p>

                      <p className="ic-muted">{applicant.email}</p>
                    </div>
                  </div>

                  <span className={`ic-status ${application.status}`}>
                    {application.status}
                  </span>
                </div>

                <div style={{ marginTop: 20 }}>
                  <strong>Applied for: {job.title}</strong>

                  <p className="ic-muted">
                    {getJobCompanyName({
                      ...job,
                      company: job.company || application.company,
                    })}
                  </p>

                  <p className="ic-muted">
                    Applied on{" "}
                    {new Date(application.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="ic-actions" style={{ marginTop: 15 }}>
                  {(applicant.skills || []).map((skill, index) => (
                    <span className="ic-status" key={`${skill}-${index}`}>
                      {skill}
                    </span>
                  ))}
                </div>

                <h3 style={{ marginTop: 24 }}>Cover letter</h3>

                <p
                  className="ic-muted"
                  style={{
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere",
                    lineHeight: 1.8,
                    marginTop: 10,
                  }}
                >
                  {application.coverLetter || "No cover letter provided."}
                </p>

                {portfolio && (
                  <a
                    href={portfolio}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ic-button ic-button-secondary"
                    style={{ marginTop: 16 }}
                  >
                    <ExternalLink size={16} />
                    View portfolio
                  </a>
                )}

                {application.decisionNote && (
                  <div className="ic-alert">
                    <strong>Decision note</strong>
                    <p>{application.decisionNote}</p>
                  </div>
                )}

                {application.status === "pending" && canReview && (
                  <div className="ic-form" style={{ marginTop: 24 }}>
                    <label>
                      Decision note (optional)
                      <textarea
                        rows={3}
                        maxLength={1000}
                        value={notes[application._id] || ""}
                        onChange={(event) =>
                          setNotes((previous) => ({
                            ...previous,
                            [application._id]: event.target.value,
                          }))
                        }
                        placeholder="Add feedback for this applicant..."
                      />
                    </label>

                    <div className="ic-actions">
                      <button
                        className="ic-button"
                        disabled={Boolean(busyId)}
                        onClick={() => handleReview(application, "accepted")}
                      >
                        Accept applicant
                      </button>

                      <button
                        className="ic-button ic-button-secondary"
                        disabled={Boolean(busyId)}
                        onClick={() => handleReview(application, "rejected")}
                      >
                        Reject applicant
                      </button>
                    </div>
                  </div>
                )}

                {application.status === "accepted" && (
                  <div style={{ marginTop: 24 }}>
                    {application.workspace ? (
                      <div className="ic-alert ic-alert-success">
                        <strong>Assigned to a workspace</strong>

                        {application.workspace?.name && (
                          <p>{application.workspace.name}</p>
                        )}

                        <Link
                          className="ic-text-link"
                          to={`/workspaces/${getId(application.workspace)}`}
                        >
                          View workspace
                        </Link>
                      </div>
                    ) : (
                      <>
                        <div className="ic-alert ic-alert-success">
                          Applicant accepted and ready for workspace enrollment.
                        </div>

                        {isCompany && canReview && (
                          <>
                            {workspaces.some(
                              (workspace) =>
                                workspace.status === "active" &&
                                getId(workspace.owner) === getId(currentUser) &&
                                getId(workspace.company) ===
                                  getId(application.company),
                            ) ? (
                              <form
                                className="ic-form"
                                style={{ marginTop: 20 }}
                                onSubmit={(event) =>
                                  handleAddMember(event, application)
                                }
                              >
                                <h3>Add to existing workspace</h3>

                                <p className="ic-muted">
                                  Select an active workspace to enroll this
                                  applicant as a team member.
                                </p>

                                <label>
                                  Select workspace
                                  <select
                                    name="workspaceId"
                                    defaultValue=""
                                    required
                                    disabled={Boolean(busyId) || loading}
                                  >
                                    <option value="" disabled>
                                      Choose a workspace
                                    </option>

                                    {workspaces
                                      .filter(
                                        (workspace) =>
                                          workspace.status === "active" &&
                                          getId(workspace.owner) ===
                                            getId(currentUser) &&
                                          getId(workspace.company) ===
                                            getId(application.company),
                                      )
                                      .map((workspace) => (
                                        <option
                                          key={workspace._id}
                                          value={workspace._id}
                                        >
                                          {workspace.name} — Slot{" "}
                                          {workspace.slot}
                                        </option>
                                      ))}
                                  </select>
                                </label>

                                <div className="ic-actions">
                                  <button
                                    type="submit"
                                    className="ic-button"
                                    disabled={Boolean(busyId) || loading}
                                  >
                                    <Users size={18} />

                                    {busyId === application._id
                                      ? "Adding member..."
                                      : "Add to Workspace"}
                                  </button>
                                </div>
                              </form>
                            ) : (
                              <div
                                className="ic-alert"
                                style={{ marginTop: 16 }}
                              >
                                <p>No active workspace is available.</p>

                                <Link
                                  className="ic-text-link"
                                  to="/company/dashboard"
                                >
                                  Manage workspaces
                                </Link>
                              </div>
                            )}
                          </>
                        )}
                      </>
                    )}
                  </div>
                )}
              </article>
            );
          })
        )}
      </section>
    </main>
  );
}
