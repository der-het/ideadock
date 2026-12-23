import React, { useEffect, useRef, useState } from "react";

import { createJob, updateJob } from "../../services/jobService";

import { getErrorMessage } from "../../services/api";

import "../company/IndependentCompany.css";

// ==================================================
// HELPERS
// ==================================================

const getId = (value) => {
  if (!value) return "";

  if (typeof value === "string") {
    return value;
  }

  return String(value._id || value.id || "");
};

const dateInput = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const year = date.getFullYear();

  const month = String(date.getMonth() + 1).padStart(2, "0");

  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const buildForm = (job) => ({
  title: job?.title || "",

  description: job?.description || "",

  requirements: job?.requirements || "",

  skills: Array.isArray(job?.skills)
    ? job.skills.join(", ")
    : job?.skills || "",

  employmentType: job?.employmentType || "full-time",

  workMode: job?.workMode || "remote",

  location: job?.location || "",

  compensation: String(job?.compensation ?? ""),

  vacancies: job?.vacancies ?? 1,

  deadline: dateInput(job?.deadline),
});

// ==================================================
// JOB FORM
// ==================================================

export default function JobForm({
  job = null,

  company = null,

  onSaved,

  onSuccess,

  onCancel,

  onClose,
}) {
  const jobId = getId(job);

  const companyId = getId(company) || getId(job?.company);

  const isEditing = Boolean(jobId);

  const [form, setForm] = useState(() => buildForm(job));

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [fieldErrors, setFieldErrors] = useState({});

  const [published, setPublished] = useState(false);

  const submittingRef = useRef(false);

  const formRef = useRef(null);

  const previousJobId = useRef(jobId);

  // Reset only when switching to another job.

  useEffect(() => {
    if (previousJobId.current !== jobId) {
      previousJobId.current = jobId;

      setForm(buildForm(job));

      setError("");

      setSuccess("");

      setFieldErrors({});

      setPublished(false);
    }
  }, [jobId, job]);

  // ==================================================
  // INPUT CHANGE
  // ==================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,

      [name]: value,
    }));

    setFieldErrors((previous) => ({
      ...previous,

      [name]: "",
    }));

    setError("");
  };

  // ==================================================
  // VALIDATE FORM
  // ==================================================

  const validateForm = () => {
    const errors = {};

    if (!companyId) {
      errors.companyId = "An approved company profile is required.";
    }

    if (!form.title.trim()) {
      errors.title = "Enter a job title.";
    } else if (form.title.trim().length > 120) {
      errors.title = "Job title cannot exceed 120 characters.";
    }

    if (!form.description.trim()) {
      errors.description = "Enter a job description.";
    } else if (form.description.trim().length > 5000) {
      errors.description = "Description cannot exceed 5000 characters.";
    }

    if (form.requirements.trim().length > 3000) {
      errors.requirements = "Requirements cannot exceed 3000 characters.";
    }

    const vacancies = Number(form.vacancies);

    if (!Number.isInteger(vacancies) || vacancies < 1 || vacancies > 100) {
      errors.vacancies = "Vacancies must be between 1 and 100.";
    } else if (isEditing && vacancies < (job?.acceptedCount || 0)) {
      errors.vacancies =
        "Vacancies cannot be lower than the accepted applicant count.";
    }

    const deadline = form.deadline
      ? new Date(`${form.deadline}T23:59:59`)
      : null;

    const deadlineChanged = form.deadline !== dateInput(job?.deadline);

    if (deadline) {
      if (Number.isNaN(deadline.getTime())) {
        errors.deadline = "Enter a valid application deadline.";
      } else if ((!isEditing || deadlineChanged) && deadline <= new Date()) {
        errors.deadline = "Select a future application deadline.";
      }
    }

    return {
      errors,

      vacancies,

      deadline,

      deadlineChanged,
    };
  };

  // ==================================================
  // SUBMIT FORM
  // ==================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submittingRef.current || published) {
      return;
    }

    setError("");

    setSuccess("");

    const { errors, vacancies, deadline, deadlineChanged } = validateForm();

    setFieldErrors(errors);

    const invalidFields = Object.keys(errors);

    if (invalidFields.length > 0) {
      setError(Object.values(errors).join(" "));

      const firstField = formRef.current?.elements.namedItem(invalidFields[0]);

      firstField?.focus();

      return;
    }

    const payload = {
      title: form.title.trim(),

      description: form.description.trim(),

      requirements: form.requirements.trim(),

      skills: [
        ...new Set(
          form.skills
            .split(",")
            .map((skill) => skill.trim())
            .filter(Boolean),
        ),
      ],

      employmentType: form.employmentType,

      workMode: form.workMode,

      location: form.location.trim(),

      compensation: form.compensation.trim(),

      vacancies,
    };

    if (!isEditing || deadlineChanged) {
      payload.deadline = deadline ? deadline.toISOString() : null;
    }

    if (!isEditing) {
      payload.companyId = companyId;
    }

    submittingRef.current = true;

    setSaving(true);

    let result;

    try {
      result = isEditing
        ? await updateJob(jobId, payload)
        : await createJob(payload);

      setPublished(true);

      setSuccess(
        isEditing
          ? "Job listing updated successfully."
          : "Job listing published successfully.",
      );
    } catch (requestError) {
      console.error(
        "Job submission failed:",
        requestError.response?.data || requestError.message,
      );

      setError(getErrorMessage(requestError, "Unable to save job listing."));

      return;
    } finally {
      submittingRef.current = false;

      setSaving(false);
    }

    // Keep refresh errors separate from API errors.
    // Prevent duplicate submissions when refreshing fails.

    try {
      const callback = onSaved || onSuccess;

      await callback?.(result);
    } catch (refreshError) {
      console.error("Job list refresh failed:", refreshError);

      setError(
        "Job saved successfully, but the listing could not refresh. Refresh the page.",
      );
    }
  };

  // ==================================================
  // FIELD ERROR
  // ==================================================

  const fieldError = (name) => {
    if (!fieldErrors[name]) {
      return null;
    }

    return (
      <small
        role="alert"
        style={{
          color: "#dc2626",

          display: "block",

          marginTop: 4,
        }}
      >
        {fieldErrors[name]}
      </small>
    );
  };

  // ==================================================
  // FORM UI
  // ==================================================

  return (
    <section className="ic-panel">
      <div className="ic-section-heading">
        <div>
          <span className="ic-eyebrow">RECRUITMENT</span>

          <h2>{isEditing ? "Edit job listing" : "Publish job listing"}</h2>

          {companyId && (
            <p className="ic-muted">
              Recruiting for{" "}
              {company?.name || job?.company?.name || "your company"}
            </p>
          )}
        </div>
      </div>

      {!companyId && (
        <div className="ic-alert ic-alert-error">
          An approved company profile is required before managing job listings.
        </div>
      )}

      <form
        ref={formRef}
        className="ic-form"
        onSubmit={handleSubmit}
        noValidate
        aria-busy={saving}
      >
        {/* JOB TITLE */}

        <label>
          Job title *
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            maxLength={120}
            placeholder="Software Developer"
            required
            aria-invalid={Boolean(fieldErrors.title)}
          />
          {fieldError("title")}
        </label>

        {/* DESCRIPTION */}

        <label>
          Job description *
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={6}
            maxLength={5000}
            placeholder="Describe the role and responsibilities..."
            required
            aria-invalid={Boolean(fieldErrors.description)}
          />
          {fieldError("description")}
        </label>

        {/* REQUIREMENTS */}

        <label>
          Requirements
          <textarea
            name="requirements"
            value={form.requirements}
            onChange={handleChange}
            rows={4}
            maxLength={3000}
            placeholder="Experience, qualifications and expectations..."
          />
          {fieldError("requirements")}
        </label>

        {/* REQUIRED SKILLS */}

        <label>
          Required skills
          <input
            name="skills"
            value={form.skills}
            onChange={handleChange}
            placeholder="React, Python, MongoDB"
          />
          <small className="ic-muted">Separate skills with commas.</small>
        </label>

        <div className="ic-form-grid">
          {/* EMPLOYMENT TYPE */}

          <label>
            Employment type
            <select
              name="employmentType"
              value={form.employmentType}
              onChange={handleChange}
            >
              <option value="full-time">Full time</option>

              <option value="part-time">Part time</option>

              <option value="internship">Internship</option>

              <option value="freelance">Freelance</option>

              <option value="volunteer">Volunteer</option>

              <option value="co-founder">Co-founder</option>
            </select>
          </label>

          {/* WORK MODE */}

          <label>
            Work mode
            <select
              name="workMode"
              value={form.workMode}
              onChange={handleChange}
            >
              <option value="remote">Remote</option>

              <option value="onsite">On-site</option>

              <option value="hybrid">Hybrid</option>
            </select>
          </label>

          {/* LOCATION */}

          <label>
            Location
            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              maxLength={200}
              placeholder="Surat, India"
            />
          </label>

          {/* COMPENSATION */}

          <label>
            Compensation
            <input
              name="compensation"
              value={form.compensation}
              onChange={handleChange}
              maxLength={200}
              placeholder="₹80,000 per month"
            />
          </label>

          {/* VACANCIES */}

          <label>
            Vacancies *
            <input
              type="number"
              name="vacancies"
              value={form.vacancies}
              onChange={handleChange}
              min={Math.max(1, job?.acceptedCount || 0)}
              max={100}
              step={1}
              required
              aria-invalid={Boolean(fieldErrors.vacancies)}
            />
            {fieldError("vacancies")}
          </label>

          {/* DEADLINE */}

          <label>
            Application deadline
            <input
              type="date"
              name="deadline"
              value={form.deadline}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.deadline)}
            />
            {fieldError("deadline")}
          </label>
        </div>

        {/* ERROR MESSAGE */}

        {error && (
          <div
            className="ic-alert ic-alert-error"
            role="alert"
            style={{
              marginTop: 12,

              marginBottom: 12,
            }}
          >
            {error}
          </div>
        )}

        {/* SUCCESS MESSAGE */}

        {success && (
          <div className="ic-alert ic-alert-success" role="status">
            {success}
          </div>
        )}

        {/* SAVING MESSAGE */}

        {saving && (
          <p className="ic-muted" role="status">
            {isEditing
              ? "Updating your job listing..."
              : "Publishing your job listing..."}
          </p>
        )}

        {/* FORM ACTIONS */}

        <div className="ic-actions">
          <button
            className="ic-button"
            type="submit"
            disabled={saving || published || !companyId}
          >
            {saving
              ? "Saving..."
              : published
                ? "Saved successfully"
                : isEditing
                  ? "Save changes"
                  : "Publish job"}
          </button>

          <button
            className="ic-button ic-button-secondary"
            type="button"
            onClick={onCancel || onClose}
            disabled={saving}
          >
            {published ? "Close" : "Cancel"}
          </button>
        </div>
      </form>
    </section>
  );
}
