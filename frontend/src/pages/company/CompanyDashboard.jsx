import React, { useState, useEffect, useCallback, useRef } from "react";

import { Link } from "react-router-dom";

import {
  Building2,
  BriefcaseBusiness,
  Users,
  LayoutDashboard,
  Settings,
  Plus,
  RefreshCw,
  ShieldCheck,
  Clock3,
  CircleAlert,
  ArrowUpRight,
  FolderKanban,
} from "lucide-react";

import { getIndependentCompany } from "../../services/independentCompanyService";

import { getMyJobs, getReceivedApplications } from "../../services/jobService";

import { getErrorMessage } from "../../services/api";

import CompanyJobForm from "./CompanyJobForm";
import CompanyProfile from "./CompanyProfile";
import WorkspaceRequestForm from "./WorkspaceRequestForm";

import "./IndependentCompany.css";

const getId = (value) => String(value?._id || value || "");

const statusLabels = {
  pending: "Verification pending",
  approved: "Verified company",
  rejected: "Verification rejected",
  suspended: "Company suspended",
};

export default function CompanyDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [tab, setTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const requestVersion = useRef(0);

  const loadDashboard = useCallback(async () => {
    const version = ++requestVersion.current;

    setLoading(true);
    setError("");

    try {
      const data = await getIndependentCompany();

      if (version !== requestVersion.current) return;

      setDashboard(data);

      if (data.canRecruit && data.company) {
        const [jobData, applicationData] = await Promise.all([
          getMyJobs(),
          getReceivedApplications(),
        ]);

        if (version !== requestVersion.current) return;

        const companyId = getId(data.company);

        setJobs(
          (Array.isArray(jobData) ? jobData : []).filter(
            (job) => getId(job.company) === companyId,
          ),
        );

        setApplications(
          (Array.isArray(applicationData) ? applicationData : []).filter(
            (application) => getId(application.company) === companyId,
          ),
        );
      } else {
        setJobs([]);
        setApplications([]);
      }
    } catch (error) {
      if (version !== requestVersion.current) return;

      setError(getErrorMessage(error, "Unable to load company dashboard."));
    } finally {
      if (version === requestVersion.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadDashboard();

    return () => {
      requestVersion.current += 1;
    };
  }, [loadDashboard]);

  const account = dashboard?.account;
  const company = dashboard?.company;
  const workspaces = dashboard?.workspaces || [];

  const status = account?.verificationStatus || "pending";

  const canRecruit = Boolean(dashboard?.canRecruit);

  const eligibleApplications = applications.filter(
    (application) =>
      application.status === "accepted" && !application.workspace,
  );

  const occupiedSlots = dashboard?.occupiedSlots || 0;

  const openJobs = jobs.filter(
    (job) =>
      job.status === "open" &&
      job.acceptedCount < job.vacancies &&
      (!job.deadline || new Date(job.deadline) > new Date()),
  ).length;

  const pendingApplications = applications.filter(
    (application) => application.status === "pending",
  ).length;

  const acceptedApplications = applications.filter(
    (application) => application.status === "accepted",
  ).length;

  const menu = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
    },
    {
      id: "publish",
      label: "Publish a job",
      icon: Plus,
    },
    {
      id: "workspaces",
      label: "Workspaces",
      icon: FolderKanban,
    },
    {
      id: "profile",
      label: "Company profile",
      icon: Settings,
    },
  ];

  const handleSaved = async (message) => {
    setNotice(message);
    setTab("overview");
    await loadDashboard();
  };

  if (loading && !dashboard) {
    return (
      <main className="ic-page">
        <div className="ic-empty">Loading company dashboard...</div>
      </main>
    );
  }

  if (!dashboard) {
    return (
      <main className="ic-page">
        <div className="ic-alert ic-alert-error">
          {error || "Company account unavailable."}
        </div>

        <button className="ic-button" onClick={loadDashboard}>
          Try again
        </button>
      </main>
    );
  }

  return (
    <main className="ic-page">
      <header className="ic-dashboard-header">
        <div className="ic-company-heading">
          <div className="ic-company-logo">
            <Building2 size={30} />
          </div>

          <div>
            <span className="ic-eyebrow">COMPANY PORTAL</span>

            <h1>{company?.name || account?.companyName}</h1>

            <p className="ic-muted">Welcome, {account?.name}</p>
          </div>
        </div>

        <div className="ic-actions">
          <span className={`ic-status ${status}`}>
            {statusLabels[status] || status}
          </span>

          <button
            className="ic-button ic-button-secondary"
            onClick={loadDashboard}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </header>

      {error && <div className="ic-alert ic-alert-error">{error}</div>}

      {notice && (
        <div className="ic-alert ic-alert-success">
          {notice}

          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      {!canRecruit ? (
        <section className="ic-verification-panel">
          <div className="ic-verification-icon">
            {status === "pending" ? (
              <Clock3 size={36} />
            ) : (
              <CircleAlert size={36} />
            )}
          </div>

          <h2>
            {status === "pending"
              ? "Your company is under review"
              : status === "rejected"
                ? "Company verification rejected"
                : status === "suspended"
                  ? "Your company has been suspended"
                  : "Recruitment is currently unavailable"}
          </h2>

          <p className="ic-muted">
            Recruitment and workspace features become available after your
            company account and company profile are approved.
          </p>

          {account?.verificationNote && (
            <div className="ic-alert">
              <strong>Administrator note</strong>
              <p>{account.verificationNote}</p>
            </div>
          )}

          <div className="ic-verification-steps">
            <div>
              <ShieldCheck size={22} />
              Account registered
            </div>

            <div>
              <Clock3 size={22} />
              Administrator verification
            </div>

            <div>
              <BriefcaseBusiness size={22} />
              Recruitment activation
            </div>
          </div>

          <button
            className="ic-button"
            onClick={loadDashboard}
            disabled={loading}
          >
            {loading ? "Checking..." : "Check verification status"}
          </button>
        </section>
      ) : (
        <div className="ic-dashboard-layout">
          <aside className="ic-sidebar">
            <span className="ic-eyebrow">MANAGEMENT</span>

            {menu.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                className={tab === id ? "active" : ""}
                onClick={() => setTab(id)}
              >
                <Icon size={19} />
                {label}
              </button>
            ))}

            <Link to="/my-jobs">
              <BriefcaseBusiness size={19} />
              Manage jobs
            </Link>

            <Link to="/received-applications">
              <Users size={19} />
              Applicants
            </Link>

            <Link to="/workspaces">
              <FolderKanban size={19} />
              My workspaces
            </Link>
          </aside>

          <section className="ic-dashboard-content">
            {tab === "overview" && (
              <>
                <div className="ic-section-heading">
                  <div>
                    <h2>Company overview</h2>
                    <p className="ic-muted">
                      Manage recruitment and collaboration.
                    </p>
                  </div>

                  <button
                    className="ic-button"
                    onClick={() => setTab("publish")}
                  >
                    <Plus size={18} />
                    Publish job
                  </button>
                </div>

                <div className="ic-stats">
                  {[
                    {
                      label: "Open jobs",
                      value: openJobs,
                      icon: BriefcaseBusiness,
                    },
                    {
                      label: "Pending applicants",
                      value: pendingApplications,
                      icon: Clock3,
                    },
                    {
                      label: "Accepted applicants",
                      value: acceptedApplications,
                      icon: Users,
                    },
                    {
                      label: "Workspace slots",
                      value: `${occupiedSlots}/2`,
                      icon: FolderKanban,
                    },
                  ].map(({ label, value, icon: Icon }) => (
                    <article className="ic-stat" key={label}>
                      <Icon size={22} />
                      <strong>{value}</strong>
                      <span>{label}</span>
                    </article>
                  ))}
                </div>

                <div className="ic-quick-grid">
                  <Link to="/my-jobs" className="ic-quick-card">
                    <BriefcaseBusiness size={24} />
                    <h3>Manage recruitment</h3>
                    <p>View and manage your job listings.</p>
                    <ArrowUpRight size={18} />
                  </Link>

                  <Link to="/received-applications" className="ic-quick-card">
                    <Users size={24} />
                    <h3>Review applicants</h3>
                    <p>Accept or reject job applications.</p>
                    <ArrowUpRight size={18} />
                  </Link>

                  <button
                    className="ic-quick-card"
                    onClick={() => setTab("workspaces")}
                  >
                    <FolderKanban size={24} />
                    <h3>Build your team</h3>
                    <p>Create and manage team workspaces.</p>
                    <ArrowUpRight size={18} />
                  </button>

                  <button
                    className="ic-quick-card"
                    onClick={() => setTab("profile")}
                  >
                    <Building2 size={24} />
                    <h3>Company profile</h3>
                    <p>Update your company information.</p>
                    <ArrowUpRight size={18} />
                  </button>
                </div>

                <div className="ic-panel">
                  <div className="ic-section-heading">
                    <h3>Recent job listings</h3>
                    <Link to="/my-jobs">View all</Link>
                  </div>

                  {!jobs.length ? (
                    <div className="ic-empty">
                      No job listings yet. Publish your first opportunity.
                    </div>
                  ) : (
                    jobs.slice(0, 5).map((job) => (
                      <div className="ic-list-row" key={job._id}>
                        <div>
                          <strong>{job.title}</strong>
                          <p className="ic-muted">
                            {job.employmentType} · {job.workMode}
                          </p>
                        </div>

                        <span className={`ic-status ${job.status}`}>
                          {job.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}

            {tab === "publish" && (
              <CompanyJobForm
                company={company}
                onSaved={() => handleSaved("Job published successfully.")}
                onCancel={() => setTab("overview")}
              />
            )}

            {tab === "profile" && (
              <CompanyProfile
                company={company}
                onSaved={() => handleSaved("Company profile updated.")}
              />
            )}

            {tab === "workspaces" && (
              <>
                <div className="ic-section-heading">
                  <div>
                    <h2>Company workspaces</h2>
                    <p className="ic-muted">
                      {occupiedSlots} of 2 slots occupied
                    </p>
                  </div>
                </div>

                <div className="ic-panel">
                  {!workspaces.length ? (
                    <div className="ic-empty">No workspaces created yet.</div>
                  ) : (
                    workspaces.map((workspace) => (
                      <div className="ic-list-row" key={workspace._id}>
                        <div>
                          <strong>{workspace.name}</strong>
                          <p className="ic-muted">Slot {workspace.slot}</p>

                          {workspace.adminNote && <p>{workspace.adminNote}</p>}
                        </div>

                        <div className="ic-actions">
                          <span className={`ic-status ${workspace.status}`}>
                            {workspace.status}
                          </span>

                          {workspace.status === "active" && (
                            <Link
                              className="ic-button"
                              to={`/workspaces/${workspace._id}`}
                            >
                              Open
                            </Link>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {occupiedSlots >= 2 ? (
                  <div className="ic-alert">
                    Maximum workspace limit reached.
                  </div>
                ) : eligibleApplications.length === 0 ? (
                  <div className="ic-panel">
                    <h3>Recruit your first team member</h3>

                    <p className="ic-muted">
                      Accept at least one job applicant before requesting a
                      workspace.
                    </p>

                    <Link className="ic-button" to="/received-applications">
                      Review applicants
                    </Link>
                  </div>
                ) : (
                  <div className="ic-panel sc-company-page">
                    <WorkspaceRequestForm
                      company={company}
                      applications={eligibleApplications}
                      onSuccess={() =>
                        handleSaved("Workspace request submitted for approval.")
                      }
                      onCancel={() => setTab("overview")}
                    />
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
