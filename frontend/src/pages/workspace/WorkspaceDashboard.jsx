import React, { useEffect, useState, useCallback, useRef } from "react";

import {
  Link,
  useParams,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import api, { getErrorMessage } from "../../services/api";

import { getWorkspaceDetails } from "../../services/teamService";

import WorkspaceOverview from "./WorkspaceOverview";

import WorkspaceMembers from "./WorkspaceMembers";

import WorkspaceMembership from "./WorkspaceMembership";

import WorkspaceChat from "./WorkspaceChat";

import WorkspaceTasks from "./WorkspaceTasks";

import "./Workspace.css";

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "members", label: "Team members" },
  { id: "chat", label: "Team chat" },
  { id: "messages", label: "Private messages" },
  { id: "tasks", label: "Tasks" },
  { id: "membership", label: "Membership" },
];

const getId = (value) => String(value?._id || value || "");

export default function WorkspaceDashboard() {
  const { id } = useParams();

  const navigate = useNavigate();

  const [searchParams, setSearchParams] = useSearchParams();

  const requestedTab = searchParams.get("tab") || "overview";

  const activeTab = tabs.some((tab) => tab.id === requestedTab)
    ? requestedTab
    : "overview";

  const [workspace, setWorkspace] = useState(null);

  const [members, setMembers] = useState([]);

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const requestRef = useRef(0);

  const selectTab = (tab) => {
    setSearchParams({ tab });
  };

  const loadWorkspace = useCallback(
    async (showLoading = true) => {
      const requestId = ++requestRef.current;

      if (showLoading) {
        setLoading(true);
      }

      setError("");

      try {
        const [workspaceData, userResponse] = await Promise.all([
          getWorkspaceDetails(id),
          api.get("/auth/me"),
        ]);

        if (requestRef.current !== requestId) {
          return;
        }

        if (!workspaceData.workspace) {
          throw new Error("Workspace data unavailable.");
        }

        setWorkspace(workspaceData.workspace);

        setMembers(
          Array.isArray(workspaceData.members) ? workspaceData.members : [],
        );

        setUser(userResponse.data.user);
      } catch (err) {
        if (requestRef.current !== requestId) {
          return;
        }

        setError(getErrorMessage(err));

        if (showLoading || [401, 403, 404].includes(err.response?.status)) {
          setWorkspace(null);
          setMembers([]);
        }
      } finally {
        if (requestRef.current === requestId) {
          setLoading(false);
        }
      }
    },
    [id],
  );

  useEffect(() => {
    setWorkspace(null);
    setMembers([]);

    loadWorkspace();

    return () => {
      requestRef.current++;
    };
  }, [loadWorkspace]);

  const refreshWorkspace = () => loadWorkspace(false);

  const currentUserId = getId(user);

  const myRole =
    currentUserId === getId(workspace?.owner)
      ? "owner"
      : currentUserId === getId(workspace?.teamLeader)
        ? "leader"
        : "member";

  if (loading || (workspace && getId(workspace) !== String(id))) {
    return <div className="sc-ws-empty">Loading workspace...</div>;
  }

  if (!workspace || !user) {
    return (
      <main className="sc-ws-page">
        <div className="sc-ws-error">{error || "Workspace unavailable."}</div>

        <Link to="/workspaces" className="sc-ws-button">
          Back to my workspaces
        </Link>
      </main>
    );
  }

  return (
    <main className="sc-ws-page">
      <Link to="/workspaces" className="sc-ws-back">
        ← My workspaces
      </Link>

      <header className="sc-ws-header">
        <div className="sc-ws-header-info">
          <div className="sc-ws-logo">
            {(workspace.name || "W").charAt(0).toUpperCase()}
          </div>

          <div>
            <span className="sc-ws-muted">
              {workspace.company?.name || "Company workspace"}
            </span>

            <h1>{workspace.name}</h1>

            <div className="sc-ws-tags">
              <span className="sc-ws-tag active">{workspace.status}</span>

              <span className="sc-ws-tag">
                {myRole === "leader" ? "Team leader" : myRole}
              </span>
            </div>
          </div>
        </div>

        <button
          className="sc-ws-button secondary"
          onClick={() => loadWorkspace()}
        >
          Refresh workspace
        </button>
      </header>

      {error && <div className="sc-ws-error">{error}</div>}

      <div className="sc-ws-layout">
        <aside className="sc-ws-sidebar">
          <span className="sc-ws-sidebar-label">WORKSPACE</span>

          <nav aria-label="Workspace navigation">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-current={activeTab === tab.id ? "page" : undefined}
                className={
                  "sc-ws-nav-button " + (activeTab === tab.id ? "active" : "")
                }
                onClick={() => selectTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {myRole === "owner" && (
            <Link to="/company/dashboard" className="sc-ws-company-link">
              Company management
            </Link>
          )}
        </aside>

        <div className="sc-ws-content">
          {activeTab === "overview" && (
            <WorkspaceOverview
              workspace={workspace}
              members={members}
              myRole={myRole}
              onNavigate={selectTab}
            />
          )}

          {activeTab === "members" && (
            <WorkspaceMembers
              workspace={workspace}
              members={members}
              myRole={myRole}
              onRefresh={refreshWorkspace}
            />
          )}

          {activeTab === "membership" && (
            <WorkspaceMembership
              workspace={workspace}
              members={members}
              myRole={myRole}
              currentUserId={currentUserId}
              onRefresh={refreshWorkspace}
              onExit={() => navigate("/workspaces")}
            />
          )}

          {activeTab === "chat" && (
            <WorkspaceChat
              key={`${id}-team`}
              workspace={workspace}
              members={members}
              currentUserId={currentUserId}
              mode="team"
            />
          )}

          {activeTab === "messages" && (
            <WorkspaceChat
              key={`${id}-private`}
              workspace={workspace}
              members={members}
              currentUserId={currentUserId}
              mode="private"
            />
          )}

          {activeTab === "tasks" && (
            <WorkspaceTasks
              key={`${id}-tasks`}
              workspace={workspace}
              members={members}
              currentUserId={currentUserId}
              myRole={myRole}
            />
          )}
        </div>
      </div>
    </main>
  );
}
