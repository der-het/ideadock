import React, { useEffect, useState, useRef } from "react";

import { Link } from "react-router-dom";

import {
  Search,
  Building2,
  MapPin,
  BriefcaseBusiness,
  ArrowRight,
  Users,
} from "lucide-react";

import { getJobs, getJobCompanyName } from "../../services/jobService";

import { getErrorMessage, getAssetUrl } from "../../services/api";

import "../company/IndependentCompany.css";

export default function BrowseJobs() {
  const [jobs, setJobs] = useState([]);

  const [search, setSearch] = useState("");
  const [employmentType, setEmploymentType] = useState("");

  const [workMode, setWorkMode] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const requestVersion = useRef(0);

  useEffect(() => {
    const version = ++requestVersion.current;

    setLoading(true);

    const timeout = window.setTimeout(async () => {
      setError("");

      try {
        const data = await getJobs({
          search: search.trim() || undefined,
          employmentType: employmentType || undefined,
          workMode: workMode || undefined,
          page,
          limit: 12,
        });

        if (version !== requestVersion.current) {
          return;
        }

        setJobs(data.jobs || []);

        setTotal(
          data.total || data.pagination?.total || data.jobs?.length || 0,
        );

        setTotalPages(
          Math.max(
            1,
            data.totalPages ||
              data.pagination?.totalPages ||
              data.pagination?.pages ||
              1,
          ),
        );
      } catch (error) {
        if (version !== requestVersion.current) {
          return;
        }

        setJobs([]);

        setError(getErrorMessage(error, "Unable to load opportunities."));
      } finally {
        if (version === requestVersion.current) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      window.clearTimeout(timeout);
      requestVersion.current += 1;
    };
  }, [search, employmentType, workMode, page]);

  return (
    <main className="ic-page">
      <header
        className="ic-panel"
        style={{
          padding: "45px 28px",
          textAlign: "center",
          background: "#eff6ff",
        }}
      >
        <span className="ic-eyebrow">IDEADOCK OPPORTUNITIES</span>

        <h1>Find your next opportunity</h1>

        <p className="ic-muted">
          <p>
            Explore jobs, internships and professional opportunities from
            verified companies.
          </p>
          teams.
        </p>
      </header>

      <section className="ic-panel" style={{ marginTop: 24 }}>
        <div className="ic-form ic-form-grid">
          <label>
            <span>
              <Search
                size={16}
                style={{
                  display: "inline",
                  marginRight: 6,
                }}
              />
              Search opportunities
            </span>

            <input
              value={search}
              placeholder="Job title, company or skill..."
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </label>

          <label>
            Employment type
            <select
              value={employmentType}
              onChange={(event) => {
                setEmploymentType(event.target.value);

                setPage(1);
              }}
            >
              <option value="">All types</option>
              <option value="full-time">Full time</option>
              <option value="part-time">Part time</option>
              <option value="internship">Internship</option>
              <option value="freelance">Freelance</option>
              <option value="volunteer">Volunteer</option>
              <option value="co-founder">Co-founder</option>
            </select>
          </label>

          <label>
            Work mode
            <select
              value={workMode}
              onChange={(event) => {
                setWorkMode(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All work modes</option>
              <option value="remote">Remote</option>
              <option value="onsite">On-site</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </label>

          <div className="ic-actions" style={{ alignSelf: "end" }}>
            <button
              className="ic-button ic-button-secondary"
              onClick={() => {
                setSearch("");
                setEmploymentType("");
                setWorkMode("");
                setPage(1);
              }}
            >
              Clear filters
            </button>
          </div>
        </div>
      </section>

      <div className="ic-section-heading" style={{ marginTop: 30 }}>
        <div>
          <h2>Available opportunities</h2>

          <p className="ic-muted">{total} matching opportunities</p>
        </div>
      </div>

      {error && <div className="ic-alert ic-alert-error">{error}</div>}

      {loading ? (
        <div className="ic-empty">Loading opportunities...</div>
      ) : jobs.length === 0 ? (
        <div className="ic-panel ic-empty">
          <BriefcaseBusiness
            size={42}
            style={{
              margin: "0 auto 15px",
            }}
          />

          <h3>No opportunities found</h3>

          <p>
            Try changing your filters or check again when new jobs are
            published.
          </p>
        </div>
      ) : (
        <section className="ic-quick-grid">
          {jobs.map((job) => {
            const companyName = getJobCompanyName(job);

            const remaining = Math.max(
              0,
              (job.vacancies || 0) - (job.acceptedCount || 0),
            );

            return (
              <article className="ic-panel" key={job._id}>
                <div
                  className="ic-company-heading"
                  style={{ marginBottom: 20 }}
                >
                  <div className="ic-company-logo">
                    {job.company?.logo ? (
                      <img
                        src={getAssetUrl(job.company.logo)}
                        alt={companyName}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "contain",
                          borderRadius: 12,
                        }}
                      />
                    ) : (
                      <Building2 size={27} />
                    )}
                  </div>

                  <div>
                    <h3>{job.title}</h3>

                    <p className="ic-muted">{companyName}</p>
                  </div>
                </div>

                <div className="ic-actions" style={{ marginBottom: 16 }}>
                  <span className="ic-status">{job.employmentType}</span>

                  <span className="ic-status">{job.workMode}</span>
                </div>

                <p className="ic-muted" style={{ marginBottom: 16 }}>
                  {(job.description || "").slice(0, 180)}

                  {(job.description || "").length > 180 && "..."}
                </p>

                <div className="ic-actions" style={{ marginBottom: 16 }}>
                  <span className="ic-muted">
                    <MapPin
                      size={15}
                      style={{
                        display: "inline",
                        marginRight: 4,
                      }}
                    />

                    {job.location || "Flexible"}
                  </span>

                  <span className="ic-muted">
                    <Users
                      size={15}
                      style={{
                        display: "inline",
                        marginRight: 4,
                      }}
                    />
                    {remaining} positions
                  </span>
                </div>

                <div className="ic-actions" style={{ marginBottom: 20 }}>
                  {(job.skills || []).slice(0, 5).map((skill, index) => (
                    <span className="ic-status" key={`${skill}-${index}`}>
                      {skill}
                    </span>
                  ))}
                </div>

                <div className="ic-section-heading">
                  <strong>
                    {job.compensation || "Compensation not specified"}
                  </strong>

                  <Link
                    to={`/jobs/${job._id}`}
                    className="inline-flex items-center justify-center gap-2
    rounded-xl bg-blue-600 px-6 py-3 font-semibold
    !text-white hover:bg-blue-700 hover:!text-white
    transition-colors"
                  >
                    View opportunity
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {totalPages > 1 && (
        <div
          className="ic-actions"
          style={{
            justifyContent: "center",
            marginTop: 30,
          }}
        >
          <button
            className="ic-button ic-button-secondary"
            disabled={page <= 1 || loading}
            onClick={() => setPage((previous) => previous - 1)}
          >
            Previous
          </button>

          <span className="ic-muted">
            Page {page} of {totalPages}
          </span>

          <button
            className="ic-button ic-button-secondary"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((previous) => previous + 1)}
          >
            Next
          </button>
        </div>
      )}
    </main>
  );
}
