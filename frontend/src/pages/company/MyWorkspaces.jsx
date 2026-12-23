import React, { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import useSession from "../../hooks/useSession";

import { getMyWorkspaces } from "../../services/workspaceService";

import { getErrorMessage } from "../../services/api";

import "./Company.css";

export default function MyWorkspaces() {
  const { user } = useSession();

  const [workspaces, setWorkspaces] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    let active = true;

    getMyWorkspaces()
      .then((data) => {
        if (active) {
          setWorkspaces(Array.isArray(data) ? data : data.workspaces || []);
        }
      })
      .catch((err) => {
        if (active) {
          setError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const getRole = (workspace) => {
    if (!user?._id) return "Member";

    const ownerId = workspace.owner?._id || workspace.owner;

    const leaderId = workspace.teamLeader?._id || workspace.teamLeader;

    if (String(ownerId) === String(user._id)) {
      return "Owner";
    }

    if (String(leaderId) === String(user._id)) {
      return "Team leader";
    }

    return "Member";
  };

  const visibleWorkspaces =
    filter === "all"
      ? workspaces
      : workspaces.filter((workspace) => workspace.status === filter);

  return (
    <main className="sc-company-page">
      <header className="sc-company-header">
        <div>
          <span className="sc-company-eyebrow">TEAM COLLABORATION</span>

          <h1>My workspaces</h1>

          <p>Access your teams, conversations and assigned tasks.</p>
        </div>

        <Link to="/company/dashboard" className="sc-company-button secondary">
          My companies
        </Link>
      </header>

      <section className="sc-company-stats">
        <div className="sc-company-stat">
          <span>Total workspaces</span>
          <strong>{workspaces.length}</strong>
        </div>

        <div className="sc-company-stat">
          <span>Active workspaces</span>

          <strong>
            {
              workspaces.filter((workspace) => workspace.status === "active")
                .length
            }
          </strong>
        </div>

        <div className="sc-company-stat">
          <span>Pending approval</span>

          <strong>
            {
              workspaces.filter((workspace) => workspace.status === "pending")
                .length
            }
          </strong>
        </div>
      </section>

      <div className="sc-company-section-title">
        <h2>Your workspaces</h2>

        <select
          aria-label="Filter workspace status"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="all">All workspaces</option>

          <option value="active">Active</option>

          <option value="pending">Pending</option>

          <option value="suspended">Suspended</option>

          <option value="rejected">Rejected</option>

          <option value="closed">Closed</option>
        </select>
      </div>

      {error && <div className="sc-company-error">{error}</div>}

      {loading ? (
        <div className="sc-company-empty">Loading workspaces...</div>
      ) : visibleWorkspaces.length === 0 ? (
        <div className="sc-company-empty">
          <h3>No workspaces found</h3>

          <p>
            Join a professional team or create a workspace for your company.
          </p>

          <Link to="/jobs" className="sc-company-button">
            Explore opportunities
          </Link>
        </div>
      ) : (
        <section className="sc-company-grid">
          {visibleWorkspaces.map((workspace) => (
            <article key={workspace._id} className="sc-company-card">
              <div className="sc-company-card-top">
                <div className="sc-company-logo">
                  {(workspace.name || "W").charAt(0).toUpperCase()}
                </div>

                <span className={"sc-company-status " + workspace.status}>
                  {workspace.status}
                </span>
              </div>

              <h2>{workspace.name}</h2>

              <p className="sc-company-muted">
                {workspace.company?.name || "Company workspace"}
              </p>

              <p className="sc-company-description">{workspace.description}</p>

              <div className="sc-company-role">
                Your role: <strong>{getRole(workspace)}</strong>
              </div>

              <p className="sc-company-muted">
                Team leader: {workspace.teamLeader?.name || "Not available"}
              </p>

              {workspace.status === "active" ? (
                <Link
                  className="sc-company-button full"
                  to={`/workspaces/${workspace._id}`}
                >
                  Open workspace
                </Link>
              ) : (
                <div className="sc-company-notice">
                  {workspace.status === "pending"
                    ? "Waiting for admin approval."
                    : "Workspace access unavailable."}
                </div>
              )}
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
