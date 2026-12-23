import React from "react";

export default function WorkspaceOverview({
  workspace,
  members = [],
  myRole,
  onNavigate,
}) {
  const activeMembers = members.filter((member) => member.status === "active");

  const pendingLeaves = members.filter(
    (member) => member.status === "leave_requested",
  );

  const stats = [
    {
      label: "Active members",
      value: activeMembers.length,
    },
    {
      label: "Leave requests",
      value: pendingLeaves.length,
    },
    {
      label: "Workspace slot",
      value: `${workspace.slot || 1}/2`,
    },
    {
      label: "Your role",
      value: myRole || "member",
    },
  ];

  return (
    <section className="sc-ws-overview">
      <div className="sc-ws-stats">
        {stats.map((stat) => (
          <article className="sc-ws-stat" key={stat.label}>
            <span>{stat.label}</span>

            <strong>{stat.value}</strong>
          </article>
        ))}
      </div>

      <article className="sc-ws-panel">
        <h2>About this workspace</h2>

        <p className="sc-ws-description">
          {workspace.description || "No workspace description provided."}
        </p>

        <div className="sc-ws-info-grid">
          <div>
            <span>Company</span>

            <strong>{workspace.company?.name || "Startup company"}</strong>
          </div>

          <div>
            <span>Workspace owner</span>

            <strong>{workspace.owner?.name || "Owner"}</strong>
          </div>

          <div>
            <span>Team leader</span>

            <strong>{workspace.teamLeader?.name || "Team leader"}</strong>
          </div>

          <div>
            <span>Created on</span>

            <strong>
              {workspace.createdAt
                ? new Date(workspace.createdAt).toLocaleDateString()
                : "Not available"}
            </strong>
          </div>
        </div>
      </article>

      <h2 className="sc-ws-heading">Quick access</h2>

      <div className="sc-ws-quick-grid">
        <button
          className="sc-ws-quick-card"
          onClick={() => onNavigate("members")}
        >
          <strong>Team members</strong>

          <span>View and manage your startup team.</span>
        </button>

        <button className="sc-ws-quick-card" onClick={() => onNavigate("chat")}>
          <strong>Team chat</strong>

          <span>Communicate with your workspace.</span>
        </button>

        <button
          className="sc-ws-quick-card"
          onClick={() => onNavigate("messages")}
        >
          <strong>Private messages</strong>

          <span>Owner and member communication.</span>
        </button>

        <button
          className="sc-ws-quick-card"
          onClick={() => onNavigate("tasks")}
        >
          <strong>Task management</strong>

          <span>Organize work and track progress.</span>
        </button>
      </div>
    </section>
  );
}
