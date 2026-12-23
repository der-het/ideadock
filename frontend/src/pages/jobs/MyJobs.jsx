import React, { useEffect, useState, useCallback, useRef } from "react";

import { Link } from "react-router-dom";

import {
  BriefcaseBusiness,
  Plus,
  RefreshCw,
  Users,
  Pencil,
  ExternalLink,
  Search,
} from "lucide-react";

import { useApp } from "../../context/AppContext";

import {
  getMyJobs,
  closeJob,
  getJobCompanyName,
} from "../../services/jobService";

import { getMyApprovedStartups } from "../../services/startupService";

import { getIndependentCompany } from "../../services/independentCompanyService";

import { getErrorMessage } from "../../services/api";

import JobForm from "./JobForm";

import "../company/IndependentCompany.css";

export default function MyJobs() {
  const { currentUser } = useApp();

  const [jobs, setJobs] = useState([]);
  const [startups, setStartups] = useState([]);
  const [company, setCompany] = useState(null);

  const [canRecruit, setCanRecruit] = useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingJob, setEditingJob] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const requestVersion = useRef(0);

  const isCompany = currentUser?.role === "company";

  const loadData = useCallback(async () => {
    const version = ++requestVersion.current;

    setLoading(true);
    setError("");

    try {
      if (isCompany) {
        const account = await getIndependentCompany();

        if (version !== requestVersion.current) {
          return;
        }

        setCompany(account.company || null);
        setStartups([]);

        setCanRecruit(Boolean(account.canRecruit && account.company));

        if (!account.canRecruit) {
          setJobs([]);
          return;
        }

        const records = await getMyJobs();

        if (version === requestVersion.current) {
          setJobs(records);
        }
      } else {
        const [records, approvedStartups] = await Promise.all([
          getMyJobs(),
          getMyApprovedStartups(),
        ]);

        if (version !== requestVersion.current) {
          return;
        }

        setCompany(null);
        setJobs(records);
        setStartups(approvedStartups);

        setCanRecruit(approvedStartups.length > 0);
      }
    } catch (error) {
      if (version !== requestVersion.current) {
        return;
      }

      setCanRecruit(false);

      setError(
        getErrorMessage(error, "Unable to load recruitment information."),
      );
    } finally {
      if (version === requestVersion.current) {
        setLoading(false);
      }
    }
  }, [isCompany, currentUser?._id]);

  useEffect(() => {
    loadData();

    return () => {
      requestVersion.current += 1;
    };
  }, [loadData]);

  const handleCreate = () => {
    if (!canRecruit) return;

    setEditingJob(null);
    setShowForm(true);
    setSuccess("");
  };

  const handleEdit = (job) => {
    setEditingJob(job);
    setShowForm(true);
    setSuccess("");
  };

  const handleSaved = async () => {
    setSuccess(
      editingJob
        ? "Job listing updated successfully."
        : "Job listing published successfully.",
    );

    setShowForm(false);
    setEditingJob(null);

    await loadData();
  };

  const handleClose = async (job) => {
    if (busyId) return;

    const confirmed = window.confirm(`Close the job listing "${job.title}"?`);

    if (!confirmed) return;

    setBusyId(job._id);
    setError("");
    setSuccess("");

    try {
      await closeJob(job._id);

      setSuccess("Job listing closed successfully.");

      await loadData();
    } catch (error) {
      setError(getErrorMessage(error, "Unable to close job listing."));
    } finally {
      setBusyId("");
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const matchesStatus = filter === "all" || job.status === filter;

    const searchable = [
      job.title,
      getJobCompanyName(job),
      job.employmentType,
      job.workMode,
    ]
      .join(" ")
      .toLowerCase();

    return matchesStatus && searchable.includes(search.trim().toLowerCase());
  });

  const stats = [
    {
      label: "Total listings",
      value: jobs.length,
    },
    {
      label: "Open listings",
      value: jobs.filter((job) => job.status === "open").length,
    },
    {
      label: "Total vacancies",
      value: jobs
        .filter((job) => job.status === "open")
        .reduce((total, job) => total + (job.vacancies || 0), 0),
    },
    {
      label: "Accepted applicants",
      value: jobs.reduce((total, job) => total + (job.acceptedCount || 0), 0),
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
          <span className="ic-eyebrow">RECRUITMENT MANAGEMENT</span>

          <h1>Manage job listings</h1>

          <p className="ic-muted">
            {company
              ? `Recruitment for ${company.name}`
              : "Create and manage recruitment opportunities."}
          </p>
        </div>

        <div className="ic-actions">
          <button
            className="ic-button ic-button-secondary"
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="ic-button"
            onClick={handleCreate}
            disabled={loading || !canRecruit}
          >
            <Plus size={18} />
            Create job
          </button>
        </div>
      </header>

      {error && <div className="ic-alert ic-alert-error">{error}</div>}

      {success && <div className="ic-alert ic-alert-success">{success}</div>}

      <section className="ic-stats">
        {stats.map((stat) => (
          <article className="ic-stat" key={stat.label}>
            <BriefcaseBusiness size={22} />

            <strong>{stat.value}</strong>
            <span>{stat.label}</span>
          </article>
        ))}
      </section>

      {!loading && !canRecruit && (
        <div className="ic-alert">
          {isCompany
            ? "Company verification is required before publishing jobs."
            : "An approved startup is required for legacy founder recruitment."}

          <Link to={isCompany ? "/company/dashboard" : "/companies"}>
            {isCompany ? "View verification status" : "View startup companies"}
          </Link>
        </div>
      )}

      {showForm && canRecruit && (
        <div style={{ marginTop: 24 }}>
          <JobForm
            job={editingJob}
            company={company}
            startups={startups}
            onSaved={handleSaved}
            onCancel={() => {
              setShowForm(false);
              setEditingJob(null);
            }}
          />
        </div>
      )}

      <section className="ic-panel" style={{ marginTop: 24 }}>
        <div className="ic-section-heading">
          <div>
            <h2>Your job listings</h2>

            <p className="ic-muted">{filteredJobs.length} listings</p>
          </div>

          <div className="ic-actions ic-form">
            <label>
              <span>
                <Search
                  size={15}
                  style={{
                    display: "inline",
                    marginRight: 5,
                  }}
                />
                Search
              </span>

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search jobs..."
              />
            </label>

            <label>
              Status
              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
              >
                <option value="all">All statuses</option>

                <option value="open">Open</option>

                <option value="closed">Closed</option>
              </select>
            </label>
          </div>
        </div>

        {loading ? (
          <div className="ic-empty">Loading job listings...</div>
        ) : filteredJobs.length === 0 ? (
          <div className="ic-empty">
            <BriefcaseBusiness
              size={38}
              style={{
                margin: "0 auto 15px",
              }}
            />

            <h3>No job listings found</h3>

            <p>
              {canRecruit
                ? "Publish your first job to start receiving applications."
                : "Recruitment is currently unavailable."}
            </p>

            {canRecruit && (
              <button
                className="ic-button"
                style={{ marginTop: 20 }}
                onClick={handleCreate}
              >
                <Plus size={17} />
                Publish your first job
              </button>
            )}
          </div>
        ) : (
          filteredJobs.map((job) => (
            <article key={job._id} className="ic-list-row">
              <div>
                <h3>{job.title}</h3>

                <p className="ic-muted">{getJobCompanyName(job)}</p>

                <p className="ic-muted">
                  {job.employmentType}
                  {" · "}
                  {job.workMode}
                  {" · "}
                  {job.location || "Flexible"}
                </p>

                <p className="ic-muted">
                  {job.acceptedCount || 0}
                  {" / "}
                  {job.vacancies || 0}
                  {" positions filled"}
                </p>

                {job.deadline && (
                  <p className="ic-muted">
                    Deadline: {new Date(job.deadline).toLocaleDateString()}
                  </p>
                )}
              </div>

              <div className="ic-actions">
                <span className={`ic-status ${job.status}`}>{job.status}</span>

                <Link
                  to={`/jobs/${job._id}`}
                  className="ic-button ic-button-secondary"
                >
                  <ExternalLink size={15} />
                  View
                </Link>

                <Link
                  to={`/received-applications?jobId=${job._id}`}
                  className="ic-button ic-button-secondary"
                >
                  <Users size={15} />
                  Applicants
                </Link>

                {canRecruit && (
                  <button
                    className="ic-button ic-button-secondary"
                    onClick={() => handleEdit(job)}
                  >
                    <Pencil size={15} />
                    Edit
                  </button>
                )}

                {canRecruit && job.status === "open" && (
                  <button
                    className="ic-button ic-button-secondary"
                    disabled={busyId === job._id}
                    onClick={() => handleClose(job)}
                  >
                    {busyId === job._id ? "Closing..." : "Close job"}
                  </button>
                )}
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
