import React from "react";
import { Link } from "react-router-dom";
import { UserRound, Building2, ArrowRight, CheckCircle2 } from "lucide-react";

import "./RegisterSelection.css";

const accounts = [
  {
    title: "Individual",
    subtitle: "Find opportunities and build your career",
    icon: UserRound,
    path: "/register/individual",
    features: [
      "Explore jobs and internships",
      "Apply for professional opportunities",
      "Discover and apply for jobs",
      "Join company workspaces",
      "Collaborate with your team",
    ],
    button: "Register as individual",
  },
  {
    title: "Company",
    subtitle: "Recruit talent and build your team",
    icon: Building2,
    path: "/register/company",
    features: [
      "Create a verified company profile",
      "Publish job opportunities",
      "Review and accept applicants",
      "Create up to two workspaces",
      "Manage team members and tasks",
    ],
    button: "Register as company",
  },
];

export default function RegisterSelection() {
  return (
    <main className="rs-page">
      <Link to="/" className="rs-brand">
        IDEADOCK
      </Link>

      <header className="rs-heading">
        <span>JOIN OUR PLATFORM</span>
        <h1>Choose your account type</h1>
        <p>Select how you want to use IDEADOCK.</p>
      </header>

      <section className="rs-grid">
        {accounts.map((account) => {
          const Icon = account.icon;

          return (
            <article className="rs-card" key={account.title}>
              <div className="rs-icon">
                <Icon size={32} />
              </div>

              <h2>{account.title}</h2>
              <p>{account.subtitle}</p>

              <div className="rs-features">
                {account.features.map((feature) => (
                  <div key={feature}>
                    <CheckCircle2 size={18} />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <Link to={account.path} className="rs-button">
                {account.button}
                <ArrowRight size={18} />
              </Link>
            </article>
          );
        })}
      </section>

      <p className="rs-login">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </main>
  );
}
