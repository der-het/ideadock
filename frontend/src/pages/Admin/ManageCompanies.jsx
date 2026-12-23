import React, { useEffect, useState, useCallback, useRef } from "react";

import {
  Building2,
  Search,
  RefreshCw,
  Clock3,
  ShieldCheck,
  Ban,
  X,
} from "lucide-react";

import {
  getCompanyAccounts,
  getCompanyAccountById,
  reviewCompanyAccount,
} from "../../services/independentCompanyService";

import { getErrorMessage } from "../../services/api";

import "./ManageCompanies.css";

const getAccount = (record) => record?.account || record?.user || record;

const getCompany = (record) => record?.company || {};

const getStatus = (record) =>
  getAccount(record)?.verificationStatus || "pending";

const getName = (record) =>
  getCompany(record)?.name ||
  getAccount(record)?.companyName ||
  "Unnamed company";

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
};

export default function ManageCompanies() {
  const [accounts, setAccounts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const listVersion = useRef(0);
  const detailVersion = useRef(0);

  const loadAccounts = useCallback(async () => {
    const version = ++listVersion.current;

    setLoading(true);
    setError("");

    try {
      const data = await getCompanyAccounts();

      if (version !== listVersion.current) return;

      const records = Array.isArray(data)
        ? data
        : data.accounts || data.companies || data.users || data.data || [];

      setAccounts(Array.isArray(records) ? records : []);
    } catch (error) {
      if (version !== listVersion.current) return;

      setError(getErrorMessage(error, "Unable to load company accounts."));
    } finally {
      if (version === listVersion.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadAccounts();

    return () => {
      listVersion.current += 1;
      detailVersion.current += 1;
    };
  }, [loadAccounts]);

  const openAccount = async (record) => {
    const version = ++detailVersion.current;

    setSelected(record);
    setNote("");
    setError("");
    setSuccess("");
    setDetailLoading(true);

    try {
      const id = getAccount(record)?._id;

      const data = await getCompanyAccountById(id);

      if (version !== detailVersion.current) return;

      setSelected(data.account || data.user ? data : data.data || data);
    } catch (error) {
      if (version !== detailVersion.current) return;

      setError(getErrorMessage(error, "Unable to load company details."));
    } finally {
      if (version === detailVersion.current) {
        setDetailLoading(false);
      }
    }
  };

  const closeAccount = () => {
    detailVersion.current += 1;
    setSelected(null);
    setDetailLoading(false);
    setNote("");
  };

  const handleReview = async (status) => {
    if (!selected || saving || detailLoading) return;

    if (["rejected", "suspended"].includes(status) && !note.trim()) {
      setError("Enter a reason for this decision.");
      return;
    }

    const confirmed = window.confirm(
      `Change ${getName(selected)} to ${status}?`,
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await reviewCompanyAccount(getAccount(selected)._id, status, note.trim());

      setSuccess(`Company verification updated to ${status}.`);

      closeAccount();
      await loadAccounts();
    } catch (error) {
      setError(getErrorMessage(error, "Unable to update verification status."));
    } finally {
      setSaving(false);
    }
  };

  const filtered = accounts.filter((record) => {
    const account = getAccount(record);

    const matchesStatus = filter === "all" || getStatus(record) === filter;

    const text = [getName(record), account?.name, account?.email]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return matchesStatus && text.includes(search.trim().toLowerCase());
  });

  const stats = [
    {
      label: "Total companies",
      value: accounts.length,
      icon: Building2,
    },
    {
      label: "Pending verification",
      value: accounts.filter((item) => getStatus(item) === "pending").length,
      icon: Clock3,
    },
    {
      label: "Approved",
      value: accounts.filter((item) => getStatus(item) === "approved").length,
      icon: ShieldCheck,
    },
    {
      label: "Rejected or suspended",
      value: accounts.filter((item) =>
        ["rejected", "suspended"].includes(getStatus(item)),
      ).length,
      icon: Ban,
    },
  ];

  const selectedAccount = getAccount(selected);
  const selectedCompany = getCompany(selected);
  const selectedStatus = getStatus(selected);

  const website =
    selectedCompany.website || selectedAccount?.companyWebsite || "";

  const safeWebsite = (() => {
    try {
      const url = new URL(website);

      return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch {
      return "";
    }
  })();

  return (
    <main className="mc-page">
      <header className="mc-header">
        <div>
          <span className="mc-eyebrow">ADMINISTRATION</span>

          <h1>Manage companies</h1>

          <p>Review company registrations and control recruitment access.</p>
        </div>

        <button
          className="mc-button secondary"
          onClick={loadAccounts}
          disabled={loading || saving}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </header>

      {error && <div className="mc-alert error">{error}</div>}

      {success && <div className="mc-alert success">{success}</div>}

      <section className="mc-stats">
        {stats.map(({ label, value, icon: Icon }) => (
          <article key={label} className="mc-stat">
            <Icon size={22} />
            <strong>{value}</strong>
            <span>{label}</span>
          </article>
        ))}
      </section>

      <section className="mc-panel">
        <div className="mc-toolbar">
          <div className="mc-search">
            <Search size={18} />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search companies..."
              aria-label="Search companies"
            />
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter verification status"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        <div className="mc-table-wrap">
          <table className="mc-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Representative</th>
                <th>Email</th>
                <th>Registered</th>
                <th>Verification</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="mc-empty">
                    Loading companies...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="mc-empty">
                    No company accounts found.
                  </td>
                </tr>
              ) : (
                filtered.map((record) => {
                  const account = getAccount(record);

                  return (
                    <tr key={account._id}>
                      <td>
                        <strong>{getName(record)}</strong>
                      </td>

                      <td>{account.name}</td>
                      <td>{account.email}</td>

                      <td>{formatDate(account.createdAt)}</td>

                      <td>
                        <span className={`mc-status ${getStatus(record)}`}>
                          {getStatus(record)}
                        </span>
                      </td>

                      <td>
                        <button
                          className="mc-button secondary"
                          onClick={() => openAccount(record)}
                          disabled={saving}
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selected && (
        <section className="mc-panel mc-detail">
          <header className="mc-header">
            <div>
              <h2>{getName(selected)}</h2>
              <p>Company verification details</p>
            </div>

            <button
              className="mc-close"
              onClick={closeAccount}
              disabled={saving}
              aria-label="Close details"
            >
              <X size={22} />
            </button>
          </header>

          {detailLoading ? (
            <div className="mc-empty">Loading details...</div>
          ) : (
            <>
              <div className="mc-detail-grid">
                <div>
                  <span>Representative</span>
                  <strong>{selectedAccount?.name}</strong>
                </div>

                <div>
                  <span>Business email</span>
                  <strong>{selectedAccount?.email}</strong>
                </div>

                <div>
                  <span>Verification status</span>
                  <strong>{selectedStatus}</strong>
                </div>

                <div>
                  <span>Registration date</span>
                  <strong>{formatDate(selectedAccount?.createdAt)}</strong>
                </div>

                <div>
                  <span>Website</span>

                  {safeWebsite ? (
                    <a
                      href={safeWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {safeWebsite}
                    </a>
                  ) : (
                    <strong>Not provided</strong>
                  )}
                </div>

                <div>
                  <span>Industry</span>
                  <strong>{selectedCompany.industry || "Not provided"}</strong>
                </div>
              </div>

              <div className="mc-description">
                <h3>Company description</h3>

                <p>
                  {selectedCompany.description ||
                    selectedAccount?.companyDescription ||
                    "No description provided."}
                </p>
              </div>

              {selectedAccount?.verificationNote && (
                <div className="mc-description">
                  <h3>Previous administrator note</h3>
                  <p>{selectedAccount.verificationNote}</p>
                </div>
              )}

              <label className="mc-note">
                Administrator note
                <textarea
                  rows={4}
                  maxLength={1000}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Enter verification notes or reason..."
                />
                <small>{note.length}/1000</small>
              </label>

              {error && <div className="mc-alert error">{error}</div>}

              <div className="mc-actions">
                {selectedStatus !== "approved" && (
                  <button
                    className="mc-button approve"
                    onClick={() => handleReview("approved")}
                    disabled={saving}
                  >
                    <ShieldCheck size={17} />
                    {selectedStatus === "suspended"
                      ? "Reactivate company"
                      : "Approve company"}
                  </button>
                )}

                {selectedStatus === "pending" && (
                  <button
                    className="mc-button danger"
                    onClick={() => handleReview("rejected")}
                    disabled={saving}
                  >
                    Reject company
                  </button>
                )}

                {selectedStatus === "approved" && (
                  <button
                    className="mc-button danger"
                    onClick={() => handleReview("suspended")}
                    disabled={saving}
                  >
                    Suspend company
                  </button>
                )}

                <button
                  className="mc-button secondary"
                  onClick={closeAccount}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </>
          )}
        </section>
      )}
    </main>
  );
}
