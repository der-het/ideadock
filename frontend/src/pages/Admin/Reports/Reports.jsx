import { useCallback, useEffect, useRef, useState } from "react";

import {
  Users,
  Building2,
  Briefcase,
  FileText,
  LayoutDashboard,
  Clock,
  RefreshCw,
  Download,
  AlertCircle,
  Loader2,
} from "lucide-react";

import api, { getErrorMessage } from "../../../services/api";

import "./Reports.css";

const formatNumber = (value) => Number(value ?? 0).toLocaleString();

function StatCard({ icon: Icon, label, value, description }) {
  return (
    <div className="id-report-stat">
      <div className="id-report-icon">
        <Icon size={21} />
      </div>

      <p className="id-report-stat-label">{label}</p>

      <h3>{formatNumber(value)}</h3>

      <p className="id-report-description">{description}</p>
    </div>
  );
}

function Breakdown({ title, description, items }) {
  const total = items.reduce((sum, item) => sum + Number(item.value || 0), 0);

  return (
    <section className="id-report-panel">
      <h3>{title}</h3>

      <p className="id-report-description">{description}</p>

      <div className="id-report-breakdown">
        {items.map((item) => {
          const percentage =
            total > 0 ? (Number(item.value || 0) / total) * 100 : 0;

          return (
            <div key={item.label} className="id-report-progress-row">
              <div className="id-report-progress-label">
                <span>{item.label}</span>

                <strong>
                  {formatNumber(item.value)} ({Math.round(percentage)}%)
                </strong>
              </div>

              <div
                className="id-report-progress-track"
                role="progressbar"
                aria-label={item.label}
                aria-valuenow={Math.round(percentage)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={`id-report-progress-fill ${item.color}`}
                  style={{
                    width: `${percentage}%`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function Reports() {
  const [stats, setStats] = useState(null);
  const [generatedAt, setGeneratedAt] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const requestRef = useRef(0);

  const loadReports = useCallback(async () => {
    const requestId = ++requestRef.current;

    try {
      setLoading(true);
      setError("");

      const { data } = await api.get("/reports/summary");

      if (requestId !== requestRef.current) {
        return;
      }

      if (!data?.success || !data?.stats) {
        throw new Error(data?.message || "Invalid report response.");
      }

      setStats(data.stats);
      setGeneratedAt(data.generatedAt);
    } catch (err) {
      if (requestId !== requestRef.current) {
        return;
      }

      setError(getErrorMessage(err, "Unable to load platform reports."));
    } finally {
      if (requestId === requestRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadReports();

    return () => {
      requestRef.current += 1;
    };
  }, [loadReports]);

  const downloadReport = () => {
    if (!stats) return;

    const rows = [
      ["Metric", "Value"],
      ["Registered Individuals", stats.individuals],
      ["Company Accounts", stats.companyAccounts],
      ["Verified Company Accounts", stats.verifiedCompanies],
      ["Pending Companies", stats.pendingCompanies],
      ["Total Job Postings", stats.totalJobs],
      ["Open Status Jobs", stats.openJobs],
      ["Closed Jobs", stats.closedJobs],
      ["Total Applications", stats.totalApplications],
      ["Pending Applications", stats.pendingApplications],
      ["Accepted Applications", stats.acceptedApplications],
      ["Rejected Applications", stats.rejectedApplications],
      ["Withdrawn Applications", stats.withdrawnApplications],
      ["Active Workspaces", stats.activeWorkspaces],
      ["Pending Workspaces", stats.pendingWorkspaces],
      ["Suspended Workspaces", stats.suspendedWorkspaces],
      ["Closed Workspaces", stats.closedWorkspaces],
      ["Pending Approvals", stats.pendingApprovals],
      ["Generated At", generatedAt],
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = `ideadock-report-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  };

  const cards = stats
    ? [
        {
          icon: Users,
          label: "Registered Individuals",
          value: stats.individuals,
          description: "Individual platform accounts",
        },
        {
          icon: Building2,
          label: "Verified Companies",
          value: stats.verifiedCompanies,
          description: "Approved company accounts",
        },
        {
          icon: Briefcase,
          label: "Published Jobs",
          value: stats.totalJobs,
          description: "All independent company job records",
        },
        {
          icon: FileText,
          label: "Job Applications",
          value: stats.totalApplications,
          description: "Applications received by companies",
        },
        {
          icon: LayoutDashboard,
          label: "Active Workspaces",
          value: stats.activeWorkspaces,
          description: "Operational team workspaces",
        },
        {
          icon: Clock,
          label: "Pending Approvals",
          value: stats.pendingApprovals,
          description: "Company and workspace reviews",
        },
      ]
    : [];

  return (
    <div className="id-reports">
      {/* PAGE HEADER */}

      <header className="id-report-header">
        <div>
          <span className="id-report-eyebrow">PLATFORM OVERVIEW</span>

          <h1>Reports & Analytics</h1>

          <p>Monitor recruitment, company accounts and workspace activity.</p>
        </div>

        <div className="id-report-actions">
          <button
            type="button"
            className="id-report-button secondary"
            onClick={loadReports}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            type="button"
            className="id-report-button primary"
            onClick={downloadReport}
            disabled={loading || !stats || Boolean(error)}
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </header>

      {/* ERROR STATE */}

      {error && (
        <div className="id-report-error" role="alert">
          <AlertCircle size={20} />

          <div>
            <strong>Unable to refresh reports</strong>
            <p>{error}</p>

            {stats && <p>Showing the last successful report.</p>}
          </div>

          <button type="button" onClick={loadReports} disabled={loading}>
            Retry
          </button>
        </div>
      )}

      {/* LOADING STATE */}

      {loading && !stats && (
        <div className="id-report-loading">
          <Loader2 size={28} className="animate-spin" />

          <p>Loading platform statistics...</p>
        </div>
      )}

      {stats && (
        <>
          <div className="id-report-update">
            <span>All-time platform statistics</span>

            {generatedAt && (
              <span>Updated: {new Date(generatedAt).toLocaleString()}</span>
            )}
          </div>

          {/* STATISTICS */}

          <div className="id-report-grid">
            {cards.map((card) => (
              <StatCard key={card.label} {...card} />
            ))}
          </div>

          {/* STATUS BREAKDOWNS */}

          <div className="id-report-panels">
            <Breakdown
              title="Application Status"
              description="Distribution of candidate applications"
              items={[
                {
                  label: "Pending",
                  value: stats.pendingApplications,
                  color: "amber",
                },
                {
                  label: "Accepted",
                  value: stats.acceptedApplications,
                  color: "green",
                },
                {
                  label: "Rejected",
                  value: stats.rejectedApplications,
                  color: "red",
                },
                {
                  label: "Withdrawn",
                  value: stats.withdrawnApplications,
                  color: "gray",
                },
              ]}
            />

            <Breakdown
              title="Workspace Status"
              description="Distribution of tracked workspace states"
              items={[
                {
                  label: "Active",
                  value: stats.activeWorkspaces,
                  color: "green",
                },
                {
                  label: "Pending",
                  value: stats.pendingWorkspaces,
                  color: "amber",
                },
                {
                  label: "Suspended",
                  value: stats.suspendedWorkspaces,
                  color: "red",
                },
                {
                  label: "Closed",
                  value: stats.closedWorkspaces,
                  color: "gray",
                },
              ]}
            />
          </div>

          {/* ADDITIONAL INFORMATION */}

          <section className="id-report-panel">
            <h3>Operational Summary</h3>

            <p className="id-report-description">
              Current company and recruitment records
            </p>

            <div className="id-report-summary">
              {[
                ["Total company accounts", stats.companyAccounts],
                ["Companies awaiting verification", stats.pendingCompanies],
                ["Jobs marked open", stats.openJobs],
                ["Closed job postings", stats.closedJobs],
                ["Workspaces awaiting approval", stats.pendingWorkspaces],
              ].map(([label, value]) => (
                <div key={label} className="id-report-summary-row">
                  <span>{label}</span>

                  <strong>{formatNumber(value)}</strong>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
