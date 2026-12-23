import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import "./IndependentCompany.css";

const initialForm = {
  companyName: "",
  name: "",
  email: "",
  companyWebsite: "",
  companyDescription: "",
  password: "",
  confirmPassword: "",
};

export default function CompanyRegister() {
  const navigate = useNavigate();
  const { register } = useApp();

  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (!form.companyName.trim() || !form.name.trim() || !form.email.trim()) {
      setError("Complete all required fields.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (form.companyWebsite.trim()) {
      try {
        const website = new URL(form.companyWebsite.trim());

        if (!["http:", "https:"].includes(website.protocol)) {
          throw new Error("Invalid website");
        }
      } catch {
        setError("Enter a valid website starting with https://.");
        return;
      }
    }

    if (!agreed) {
      setError("Confirm that you represent this company.");
      return;
    }

    setLoading(true);

    try {
      const result = await register({
        accountType: "company",
        companyName: form.companyName.trim(),
        name: form.name.trim(),
        email: form.email.trim(),
        companyWebsite: form.companyWebsite.trim(),
        companyDescription: form.companyDescription.trim(),
        password: form.password,
      });

      if (!result.success) {
        setError(result.message || "Registration failed.");
        return;
      }

      navigate("/company/dashboard", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to register your company.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="ic-register">
      <section className="ic-register-intro">
        <Link to="/" className="ic-brand">
          IDEADOCK
        </Link>

        <span className="ic-eyebrow">COMPANY REGISTRATION</span>

        <h1>Build your company. Find your team.</h1>

        <p>
          Recruit talented individuals, manage applications and collaborate in
          dedicated team workspaces.
        </p>

        <div className="ic-feature-list">
          {[
            "Create and publish job listings",
            "Discover skilled professionals",
            "Review and accept applications",
            "Manage dedicated team workspaces",
            "Collaborate through chat and tasks",
          ].map((feature) => (
            <div key={feature}>
              <span className="ic-check">✓</span>
              {feature}
            </div>
          ))}
        </div>

        <Link to="/register" className="ic-text-link">
          Looking for opportunities? Register as an individual
        </Link>
      </section>

      <section className="ic-register-form-section">
        <form className="ic-register-form ic-form" onSubmit={handleSubmit}>
          <span className="ic-eyebrow">GET STARTED</span>

          <h2>Create company account</h2>

          <p className="ic-muted">
            Your company will be reviewed before recruitment features are
            activated.
          </p>

          {error && (
            <div className="ic-alert ic-alert-error" role="alert">
              {error}
            </div>
          )}

          <label>
            Company name *
            <input
              name="companyName"
              value={form.companyName}
              onChange={handleChange}
              placeholder="TechNova Solutions"
              maxLength={150}
              required
            />
          </label>

          <label>
            Representative name *
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Your full name"
              autoComplete="name"
              required
            />
          </label>

          <label>
            Business email *
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="hello@company.com"
              autoComplete="email"
              required
            />
          </label>

          <label>
            Company website
            <input
              name="companyWebsite"
              type="url"
              value={form.companyWebsite}
              onChange={handleChange}
              placeholder="https://company.com"
              maxLength={500}
            />
          </label>

          <label>
            About your company
            <textarea
              name="companyDescription"
              value={form.companyDescription}
              onChange={handleChange}
              placeholder="Tell us about your company..."
              rows={3}
              maxLength={5000}
            />
          </label>

          <label>
            Password *
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>

          <label>
            Confirm password *
            <input
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              value={form.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />
          </label>

          <label className="ic-checkbox">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(event) => setShowPassword(event.target.checked)}
            />
            Show passwords
          </label>

          <label className="ic-checkbox">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(event) => setAgreed(event.target.checked)}
              required
            />
            I confirm that I am authorized to represent this company.
          </label>

          <button type="submit" className="ic-button" disabled={loading}>
            {loading ? "Creating account..." : "Create company account"}
          </button>

          <p className="ic-login-link">
            Already registered? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </section>
    </main>
  );
}
