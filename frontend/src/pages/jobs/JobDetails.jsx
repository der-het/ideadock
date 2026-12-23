import React, { useEffect, useState } from "react";

import { Link, useParams, useLocation } from "react-router-dom";

import {
  Building2,
  MapPin,
  BriefcaseBusiness,
  Users,
  CalendarDays,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";

import { useApp } from "../../context/AppContext";

import {
  getJobById,
  applyForJob,
  getMyApplications,
  getJobCompanyName,
} from "../../services/jobService";

import { getErrorMessage } from "../../services/api";

import "../company/IndependentCompany.css";

const getId = (value) => String(value?._id || value?.id || value || "");

export default function JobDetails() {
  const { id } = useParams();
  const location = useLocation();

  const { currentUser, authLoading } = useApp();

  const [job, setJob] = useState(null);
  const [application, setApplication] = useState(null);

  const [coverLetter, setCoverLetter] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");

  const [loading, setLoading] = useState(true);
  const [checkingApplication, setCheckingApplication] = useState(true);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [applicationError, setApplicationError] = useState("");

  useEffect(() => {
    let active = true;

    setLoading(true);
    setJob(null);
    setError("");
    setCoverLetter("");
    setPortfolioUrl("");

    getJobById(id)
      .then((record) => {
        if (active) setJob(record);
      })
      .catch((error) => {
        if (active) {
          setError(getErrorMessage(error, "Unable to load this opportunity."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    let active = true;

    setApplication(null);
    setApplicationError("");

    if (authLoading) {
      setCheckingApplication(true);
      return;
    }

    if (currentUser?.role !== "user") {
      setCheckingApplication(false);
      return;
    }

    setCheckingApplication(true);

    getMyApplications()
      .then((records) => {
        if (!active) return;

        const existing = records.find((record) => getId(record.job) === id);

        setApplication(existing || null);
      })
      .catch((error) => {
        if (active) {
          setApplicationError(
            getErrorMessage(error, "Unable to check application status."),
          );
        }
      })
      .finally(() => {
        if (active) {
          setCheckingApplication(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id, currentUser?._id, currentUser?.role, authLoading]);

  const remaining = Math.max(
    0,
    (job?.vacancies || 0) - (job?.acceptedCount || 0),
  );

  const expired = Boolean(
    job?.deadline && new Date(job.deadline) <= new Date(),
  );

  const available = job?.status === "open" && remaining > 0 && !expired;

  const isOwner =
    Boolean(currentUser) && getId(job?.owner) === getId(currentUser);

  const canApply =
    currentUser?.role === "user" &&
    !isOwner &&
    available &&
    !application &&
    !checkingApplication &&
    !applicationError;

  const handleApply = async (event) => {
    event.preventDefault();

    if (!canApply || saving) return;

    setError("");

    if (!coverLetter.trim()) {
      setError("Enter a cover letter.");
      return;
    }

    if (portfolioUrl.trim()) {
      try {
        const url = new URL(portfolioUrl.trim());

        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error("Invalid URL");
        }
      } catch {
        setError("Enter a valid portfolio URL.");
        return;
      }
    }

    setSaving(true);

    try {
      const result = await applyForJob({
        jobId: id,
        coverLetter: coverLetter.trim(),
        portfolioUrl: portfolioUrl.trim(),
      });

      setApplication(result);
      setCoverLetter("");
      setPortfolioUrl("");
    } catch (error) {
      setError(getErrorMessage(error, "Unable to submit your application."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="ic-page">
        <div className="ic-empty">Loading opportunity...</div>
      </main>
    );
  }

  if (!job) {
    return (
      <main className="ic-page">
        <div className="ic-alert ic-alert-error">
          {error || "Job listing not found."}
        </div>

        <Link to="/jobs" className="ic-button">
          Browse jobs
        </Link>
      </main>
    );
  }

  return (
    <main className="ic-page">
      <Link to="/jobs" className="ic-text-link">
        <ArrowLeft size={16} />
        Back to opportunities
      </Link>

      <section className="ic-panel" style={{ marginTop: 24 }}>
        <div className="ic-company-heading">
          <div className="ic-company-logo">
            <Building2 size={32} />
          </div>

          <div>
            <span className="ic-eyebrow">JOB OPPORTUNITY</span>

            <h1>{job.title}</h1>

            <p className="ic-muted">{getJobCompanyName(job)}</p>
          </div>
        </div>

        <div className="ic-actions" style={{ marginTop: 24 }}>
          <span className="ic-status">{job.employmentType}</span>

          <span className="ic-status">{job.workMode}</span>

          <span className={`ic-status ${job.status}`}>
            {available ? "Accepting applications" : "Unavailable"}
          </span>
        </div>
      </section>

      <section className="ic-stats" style={{ marginTop: 24 }}>
        <article className="ic-stat">
          <MapPin size={22} />
          <strong>{job.location || "Flexible"}</strong>
          <span>Location</span>
        </article>

        <article className="ic-stat">
          <Users size={22} />
          <strong>{remaining}</strong>
          <span>Available positions</span>
        </article>

        <article className="ic-stat">
          <BriefcaseBusiness size={22} />
          <strong>{job.compensation || "Not specified"}</strong>
          <span>Compensation</span>
        </article>

        <article className="ic-stat">
          <CalendarDays size={22} />
          <strong>
            {job.deadline
              ? new Date(job.deadline).toLocaleDateString()
              : "Open deadline"}
          </strong>
          <span>Application deadline</span>
        </article>
      </section>

      <section className="ic-panel" style={{ marginTop: 24 }}>
        <h2>Job description</h2>

        <p
          className="ic-muted"
          style={{
            whiteSpace: "pre-wrap",
            lineHeight: 1.8,
            marginTop: 16,
            overflowWrap: "anywhere",
          }}
        >
          {job.description}
        </p>

        {job.requirements && (
          <>
            <h2 style={{ marginTop: 30 }}>Requirements</h2>

            <p
              className="ic-muted"
              style={{
                whiteSpace: "pre-wrap",
                lineHeight: 1.8,
                marginTop: 12,
              }}
            >
              {job.requirements}
            </p>
          </>
        )}

        {job.skills?.length > 0 && (
          <>
            <h2 style={{ marginTop: 30 }}>Required skills</h2>

            <div className="ic-actions" style={{ marginTop: 12 }}>
              {job.skills.map((skill, index) => (
                <span className="ic-status" key={`${skill}-${index}`}>
                  {skill}
                </span>
              ))}
            </div>
          </>
        )}
      </section>

      <section className="ic-panel" style={{ marginTop: 24 }}>
        <h2>Apply for this opportunity</h2>

        {error && <div className="ic-alert ic-alert-error">{error}</div>}

        {authLoading || checkingApplication ? (
          <p className="ic-muted">Checking your account...</p>
        ) : application ? (
          <div className="ic-alert ic-alert-success">
            <CheckCircle2 size={22} />

            <p>
              Your application status: <strong>{application.status}</strong>
            </p>

            <Link to="/my-applications">View my applications</Link>
          </div>
        ) : !available ? (
          <div className="ic-alert">
            This job is no longer accepting applications.
          </div>
        ) : !currentUser ? (
          <Link to="/login" state={{ from: location }} className="ic-button">
            Sign in to apply
          </Link>
        ) : isOwner ? (
          <div className="ic-alert">
            You cannot apply to your own job listing.
          </div>
        ) : currentUser.role !== "user" ? (
          <div className="ic-alert">
            Only individual accounts can apply for jobs.
          </div>
        ) : applicationError ? (
          <div className="ic-alert ic-alert-error">{applicationError}</div>
        ) : (
          <form className="ic-form" onSubmit={handleApply}>
            <label>
              Cover letter *
              <textarea
                rows={7}
                value={coverLetter}
                maxLength={3000}
                onChange={(event) => setCoverLetter(event.target.value)}
                placeholder="Explain why you are a good fit..."
                required
              />
              <small className="ic-muted">{coverLetter.length}/3000</small>
            </label>

            <label>
              Portfolio or resume link
              <input
                type="url"
                value={portfolioUrl}
                maxLength={500}
                onChange={(event) => setPortfolioUrl(event.target.value)}
                placeholder="https://..."
              />
            </label>

            <button
              className="ic-button"
              type="submit"
              disabled={saving || !canApply}
            >
              {saving ? "Submitting..." : "Submit application"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
