import React, { useEffect, useState, useCallback, useRef } from "react";

import { Link } from "react-router-dom";

import {
  BriefcaseBusiness,
  Clock3,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Building2,
} from "lucide-react";

import {
  getMyApplications,
  withdrawApplication,
  getJobCompanyName,
} from "../../services/jobService";

import { getErrorMessage } from "../../services/api";

import "../company/IndependentCompany.css";

const getId = (value) => String(value?._id || value?.id || value || "");

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [filter, setFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const requestVersion = useRef(0);

  const loadApplications = useCallback(async () => {
    const version = ++requestVersion.current;

    setLoading(true);
    setError("");

    try {
      const records = await getMyApplications();

      if (version === requestVersion.current) {
        setApplications(records);
      }
    } catch (error) {
      if (version === requestVersion.current) {
        setError(getErrorMessage(error, "Unable to load your applications."));
      }
    } finally {
      if (version === requestVersion.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadApplications();

    return () => {
      requestVersion.current += 1;
    };
  }, [loadApplications]);

  const handleWithdraw = async (application) => {
    if (busyId || application.status !== "pending") {
      return;
    }

    if (!window.confirm("Withdraw this application?")) {
      return;
    }

    setBusyId(application._id);
    setError("");
    setSuccess("");

    try {
      await withdrawApplication(application._id);

      setSuccess("Application withdrawn successfully.");

      await loadApplications();
    } catch (error) {
      setError(getErrorMessage(error, "Unable to withdraw application."));
    } finally {
      setBusyId("");
    }
  };

  const filtered = applications.filter(
    (application) => filter === "all" || application.status === filter,
  );

  const stats = [
    {
      label: "Total applications",
      value: applications.length,
      icon: BriefcaseBusiness,
    },
    {
      label: "Pending",
      value: applications.filter((item) => item.status === "pending").length,
      icon: Clock3,
    },
    {
      label: "Accepted",
      value: applications.filter((item) => item.status === "accepted").length,
      icon: CheckCircle2,
    },
    {
      label: "Rejected",
      value: applications.filter((item) => item.status === "rejected").length,
      icon: XCircle,
    },
  ];

  return (
    <main className="ic-page">
      <Link to="/dashboard" className="ic-text-link">
        ← Back to dashboard
      </Link>

      <header className="ic-dashboard-header">
        <div>
          <span className="ic-eyebrow">CAREER MANAGEMENT</span>

          <h1>My applications</h1>

          <p className="ic-muted">
            Track your job applications and recruitment decisions.
          </p>
        </div>

        <div className="ic-actions">
          <button
            className="ic-button ic-button-secondary"
            onClick={loadApplications}
            disabled={loading || Boolean(busyId)}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <Link to="/jobs" className="ic-button">
            Browse opportunities
          </Link>
        </div>
      </header>

      {error && <div className="ic-alert ic-alert-error">{error}</div>}

      {success && <div className="ic-alert ic-alert-success">{success}</div>}

      <section className="ic-stats">
        {stats.map(({ label, value, icon: Icon }) => (
          <article className="ic-stat" key={label}>
            <Icon size={22} />
            <strong>{value}</strong>
            <span>{label}</span>
          </article>
        ))}
      </section>

      <section className="ic-panel" style={{ marginTop: 24 }}>
        <div className="ic-section-heading">
          <div>
            <h2>Application history</h2>

            <p className="ic-muted">{filtered.length} applications</p>
          </div>

          <div className="ic-form">
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Application status"
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
              <option value="withdrawn">Withdrawn</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="ic-empty">Loading applications...</div>
        ) : filtered.length === 0 ? (
          <div className="ic-empty">
            <BriefcaseBusiness size={40} />

            <h3>No applications found</h3>

            <p>Explore opportunities and apply for your next role.</p>

            <Link to="/jobs" className="ic-button" style={{ marginTop: 18 }}>
              Find jobs
            </Link>
          </div>
        ) : (
          filtered.map((application) => {
            const job = application.job || {};

            const companyName = getJobCompanyName({
              ...job,
              company: job.company || application.company,
              startup: job.startup || application.startup,
            });

            return (
              <article
                className="ic-panel"
                key={application._id}
                style={{ marginTop: 18 }}
              >
                <div className="ic-section-heading">
                  <div className="ic-company-heading">
                    <div className="ic-company-logo">
                      <Building2 size={25} />
                    </div>

                    <div>
                      <h3>{job.title || "Job opportunity"}</h3>

                      <p className="ic-muted">{companyName}</p>

                      <p className="ic-muted">
                        Applied on{" "}
                        {new Date(application.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <span className={`ic-status ${application.status}`}>
                    {application.status}
                  </span>
                </div>

                {application.decisionNote && (
                  <div className="ic-alert" style={{ marginTop: 18 }}>
                    <strong>Recruiter feedback</strong>

                    <p
                      style={{
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {application.decisionNote}
                    </p>
                  </div>
                )}

                {application.status === "accepted" && (
                  <div
                    className="ic-alert ic-alert-success"
                    style={{ marginTop: 18 }}
                  >
                    <strong>
                      Congratulations! Your application has been accepted.
                    </strong>

                    <p>
                      {application.workspace
                        ? "You have been assigned to a workspace."
                        : "The company can now include you in a workspace request."}
                    </p>
                  </div>
                )}

                <div className="ic-actions" style={{ marginTop: 18 }}>
                  {getId(job) && (
                    <Link
                      className="ic-button ic-button-secondary"
                      to={`/jobs/${getId(job)}`}
                    >
                      View job
                    </Link>
                  )}

                  {application.status === "pending" && (
                    <button
                      className="ic-button ic-button-secondary"
                      disabled={Boolean(busyId)}
                      onClick={() => handleWithdraw(application)}
                    >
                      {busyId === application._id
                        ? "Withdrawing..."
                        : "Withdraw application"}
                    </button>
                  )}

                  {application.status === "accepted" &&
                    application.workspace && (
                      <Link
                        className="ic-button"
                        to={`/workspaces/${getId(application.workspace)}`}
                      >
                        Open workspace
                      </Link>
                    )}
                </div>
              </article>
            );
          })
        )}
      </section>
    </main>
  );
}
