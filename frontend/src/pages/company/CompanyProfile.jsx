import React, { useEffect, useRef, useState } from "react";

import { updateIndependentCompany } from "../../services/independentCompanyService";

import { getErrorMessage } from "../../services/api";

import "./IndependentCompany.css";

const COMPANY_SIZES = [
  "1-10",
  "11-50",
  "51-200",
  "201-500",
  "501-1000",
  "1000+",
];

const buildForm = (company) => ({
  description: company?.description || "",
  website: company?.website || "",
  industry: company?.industry || "",
  location: company?.location || "",
  companySize: company?.companySize || "",
  foundedYear: company?.foundedYear || "",
});

export default function CompanyProfile({ company, onSaved }) {
  const [form, setForm] = useState(() => buildForm(company));

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const submittingRef = useRef(false);

  const currentYear = new Date().getFullYear();

  useEffect(() => {
    setForm(buildForm(company));
    setError("");
    setSuccess("");
  }, [company]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleReset = () => {
    setForm(buildForm(company));
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submittingRef.current) return;

    setError("");
    setSuccess("");

    if (!company?._id) {
      setError("Company profile is unavailable.");
      return;
    }

    if (
      company.status !== "active" ||
      company.verificationStatus !== "approved"
    ) {
      setError("Only verified and active companies can update their profile.");
      return;
    }

    const description = form.description.trim();
    const website = form.website.trim();
    const industry = form.industry.trim();
    const location = form.location.trim();

    if (description.length > 5000) {
      setError("Description cannot exceed 5000 characters.");
      return;
    }

    if (industry.length > 100) {
      setError("Industry cannot exceed 100 characters.");
      return;
    }

    if (location.length > 200) {
      setError("Location cannot exceed 200 characters.");
      return;
    }

    if (website) {
      try {
        const parsedUrl = new URL(website);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          throw new Error("Invalid protocol");
        }
      } catch {
        setError("Enter a valid website starting with https:// or http://.");
        return;
      }
    }

    if (form.companySize && !COMPANY_SIZES.includes(form.companySize)) {
      setError("Select a valid company size.");
      return;
    }

    const foundedYear =
      form.foundedYear === "" ? null : Number(form.foundedYear);

    if (
      foundedYear !== null &&
      (!Number.isInteger(foundedYear) ||
        foundedYear < 1800 ||
        foundedYear > currentYear)
    ) {
      setError(`Founded year must be between 1800 and ${currentYear}.`);
      return;
    }

    submittingRef.current = true;
    setSaving(true);

    let updatedCompany;

    try {
      updatedCompany = await updateIndependentCompany({
        description,
        website,
        industry,
        location,
        companySize: form.companySize,
        foundedYear,
      });

      if (updatedCompany) {
        setForm(buildForm(updatedCompany));
      }

      setSuccess("Company profile updated successfully.");
    } catch (requestError) {
      setError(
        getErrorMessage(requestError, "Unable to update company profile."),
      );

      return;
    } finally {
      submittingRef.current = false;
      setSaving(false);
    }

    try {
      await onSaved?.(updatedCompany);
    } catch (refreshError) {
      console.error("Company dashboard refresh failed:", refreshError);

      setError(
        "Profile saved successfully, but the dashboard could not refresh.",
      );
    }
  };

  if (!company?._id) {
    return (
      <div className="ic-alert ic-alert-error">
        Company profile is unavailable.
      </div>
    );
  }

  const canEdit =
    company.status === "active" && company.verificationStatus === "approved";

  return (
    <section className="ic-panel">
      <div className="ic-section-heading">
        <div>
          <span className="ic-eyebrow">COMPANY SETTINGS</span>

          <h2>Company profile</h2>

          <p className="ic-muted">
            Manage the information visible to potential employees and
            applicants.
          </p>
        </div>
      </div>

      {!canEdit && (
        <div className="ic-alert ic-alert-error">
          Your company must be verified and active before editing its profile.
        </div>
      )}

      <form className="ic-form" onSubmit={handleSubmit}>
        <div className="ic-form-grid">
          <label>
            Company name
            <input type="text" value={company.name || ""} disabled />
            <small className="ic-muted">
              Verified company names cannot be changed here.
            </small>
          </label>

          <label>
            Verification status
            <input
              type="text"
              value={
                company.verificationStatus === "approved"
                  ? "Verified company"
                  : company.verificationStatus || "Pending"
              }
              disabled
            />
          </label>
        </div>

        <label>
          Company description
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe your company, mission, products and culture."
            rows={6}
            maxLength={5000}
            disabled={saving || !canEdit}
          />
          <small className="ic-muted">
            {form.description.length}/5000 characters
          </small>
        </label>

        <div className="ic-form-grid">
          <label>
            Company website
            <input
              type="url"
              name="website"
              value={form.website}
              onChange={handleChange}
              placeholder="https://example.com"
              disabled={saving || !canEdit}
            />
          </label>

          <label>
            Industry
            <input
              type="text"
              name="industry"
              value={form.industry}
              onChange={handleChange}
              placeholder="Technology, Finance, Healthcare..."
              maxLength={100}
              disabled={saving || !canEdit}
            />
          </label>

          <label>
            Company location
            <input
              type="text"
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="City, Country"
              maxLength={200}
              disabled={saving || !canEdit}
            />
          </label>

          <label>
            Company size
            <select
              name="companySize"
              value={form.companySize}
              onChange={handleChange}
              disabled={saving || !canEdit}
            >
              <option value="">Select company size</option>

              {COMPANY_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size} employees
                </option>
              ))}
            </select>
          </label>

          <label>
            Founded year
            <input
              type="number"
              name="foundedYear"
              value={form.foundedYear}
              onChange={handleChange}
              placeholder="2020"
              min={1800}
              max={currentYear}
              step={1}
              disabled={saving || !canEdit}
            />
          </label>
        </div>

        {error && (
          <div className="ic-alert ic-alert-error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="ic-alert ic-alert-success" role="status">
            {success}
          </div>
        )}

        <div className="ic-actions">
          <button
            type="submit"
            className="ic-button"
            disabled={saving || !canEdit}
          >
            {saving ? "Saving changes..." : "Save company profile"}
          </button>

          <button
            type="button"
            className="ic-button ic-button-secondary"
            onClick={handleReset}
            disabled={saving || !canEdit}
          >
            Reset changes
          </button>
        </div>
      </form>
    </section>
  );
}
