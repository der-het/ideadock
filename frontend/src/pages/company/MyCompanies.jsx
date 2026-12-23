import React, { useEffect, useState, useCallback } from "react";

import { Link } from "react-router-dom";

import { getMyCompanies, createCompany } from "../../services/workspaceService";

import { getMyApprovedStartups } from "../../services/startupService";

import { getErrorMessage } from "../../services/api";

import "./Company.css";

export default function MyCompanies() {
  const [companies, setCompanies] = useState([]);
  const [startups, setStartups] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    startupId: "",
    website: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [companyData, startupData] = await Promise.all([
        getMyCompanies(),
        getMyApprovedStartups(),
      ]);

      setCompanies(companyData || []);
      setStartups(startupData || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const availableStartups = startups.filter(
    (startup) =>
      !companies.some(
        (company) =>
          String(company.startup?._id || company.startup) ===
          String(startup._id),
      ),
  );

  const openForm = () => {
    setForm({
      startupId: availableStartups[0]?._id || "",
      website: "",
    });

    setSuccess("");
    setShowForm(true);
  };

  const handleCreate = async (event) => {
    event.preventDefault();

    if (saving) return;

    setError("");

    if (!form.startupId) {
      setError("Please select a startup.");
      return;
    }

    if (form.website.trim()) {
      try {
        const url = new URL(form.website.trim());

        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error("Invalid URL");
        }
      } catch {
        setError("Enter a valid HTTP or HTTPS website.");

        return;
      }
    }

    setSaving(true);

    try {
      await createCompany({
        startupId: form.startupId,
        website: form.website.trim(),
      });

      setShowForm(false);

      setSuccess("Company created successfully.");

      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="sc-company-page">
      <header className="sc-company-header">
        <div>
          <span className="sc-company-eyebrow">COMPANY MANAGEMENT</span>

          <h1>My companies</h1>

          <p>
            Turn your approved startup ideas into organized working companies.
          </p>
        </div>

        <button
          className="sc-company-button"
          disabled={loading || availableStartups.length === 0}
          onClick={openForm}
        >
          + Create company
        </button>
      </header>

      <section className="sc-company-stats">
        <div className="sc-company-stat">
          <span>Total companies</span>
          <strong>{companies.length}</strong>
        </div>

        <div className="sc-company-stat">
          <span>Active companies</span>

          <strong>
            {companies.filter((company) => company.status === "active").length}
          </strong>
        </div>

        <div className="sc-company-stat">
          <span>Approved startups</span>
          <strong>{startups.length}</strong>
        </div>
      </section>

      {error && <div className="sc-company-error">{error}</div>}

      {success && <div className="sc-company-success">{success}</div>}

      {showForm && (
        <section className="sc-company-panel">
          <h2>Create a company</h2>

          <form className="sc-company-form" onSubmit={handleCreate}>
            <label htmlFor="company-startup">Select approved startup</label>

            <select
              id="company-startup"
              value={form.startupId}
              required
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  startupId: event.target.value,
                }))
              }
            >
              <option value="">Select startup</option>

              {availableStartups.map((startup) => (
                <option key={startup._id} value={startup._id}>
                  {startup.startupName}
                </option>
              ))}
            </select>

            <label htmlFor="company-website">Company website (optional)</label>

            <input
              id="company-website"
              type="url"
              placeholder="https://example.com"
              value={form.website}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  website: event.target.value,
                }))
              }
            />

            <p className="sc-company-muted">
              Your company name and description will initially be copied from
              your approved startup.
            </p>

            <div className="sc-company-actions">
              <button
                type="button"
                className="sc-company-button secondary"
                disabled={saving}
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="sc-company-button"
                disabled={saving}
              >
                {saving ? "Creating..." : "Create company"}
              </button>
            </div>
          </form>
        </section>
      )}

      {loading ? (
        <div className="sc-company-empty">Loading companies...</div>
      ) : companies.length === 0 ? (
        <div className="sc-company-empty">
          <h3>No companies yet</h3>

          <p>Create a company from one of your approved startup ideas.</p>

          {availableStartups.length === 0 && (
            <Link to="/dashboard" className="sc-company-button">
              Go to startup dashboard
            </Link>
          )}
        </div>
      ) : (
        <section className="sc-company-grid">
          {companies.map((company) => (
            <article key={company._id} className="sc-company-card">
              <div className="sc-company-card-top">
                <div className="sc-company-logo">
                  {(company.name || "C").charAt(0).toUpperCase()}
                </div>

                <span className={"sc-company-status " + company.status}>
                  {company.status}
                </span>
              </div>

              <h2>{company.name}</h2>

              <p className="sc-company-description">{company.description}</p>

              <p className="sc-company-muted">Maximum 2 workspaces</p>

              <Link
                className="sc-company-button full"
                to={`/companies/${company._id}`}
              >
                Manage company
              </Link>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
