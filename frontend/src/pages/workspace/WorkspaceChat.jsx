import React, { useEffect, useState } from "react";

import ChatConversation from "./ChatConversation";

import { getAssetUrl } from "../../services/api";

import "./WorkspaceChat.css";

const getId = (value) => String(value?._id || value || "");

export default function WorkspaceChat({
  workspace,
  members = [],
  currentUserId,
  mode = "team",
}) {
  const [selectedUser, setSelectedUser] = useState("");

  const [search, setSearch] = useState("");

  const ownerId = getId(workspace.owner);

  const isOwner = ownerId === String(currentUserId);

  const activeMembers = members.filter((member) =>
    ["active", "leave_requested"].includes(member.status),
  );

  const contacts = activeMembers
    .map((member) => ({
      ...member.user,
      _id: getId(member.user),
      membershipRole: member.role,
    }))
    .filter((contact) => {
      if (!contact._id || contact._id === String(currentUserId)) {
        return false;
      }

      return isOwner || contact._id === ownerId;
    });

  const contactIds = contacts.map((contact) => contact._id).join(",");

  useEffect(() => {
    const availableIds = contactIds ? contactIds.split(",") : [];

    setSelectedUser((previous) =>
      availableIds.includes(previous) ? previous : availableIds[0] || "",
    );
  }, [contactIds, workspace._id]);

  const selectedContact = contacts.find(
    (contact) => contact._id === selectedUser,
  );

  const visibleContacts = contacts.filter((contact) =>
    [contact.name, contact.title]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );

  if (mode === "team") {
    return (
      <ChatConversation
        key={`${workspace._id}-team`}
        workspaceId={workspace._id}
        currentUserId={currentUserId}
        type="team"
        title="Team chat"
        subtitle={`${activeMembers.length} workspace participants`}
      />
    );
  }

  return (
    <section className="sc-private-chat">
      <div className="sc-private-notice">
        {isOwner
          ? "You can communicate privately with your workspace members."
          : "Private messaging is available between you and your workspace owner."}
      </div>

      <div className="sc-private-layout">
        <aside className="sc-chat-contacts">
          <h3>Conversations</h3>

          {isOwner && (
            <input
              type="search"
              value={search}
              aria-label="Search conversations"
              placeholder="Search members..."
              onChange={(event) => setSearch(event.target.value)}
            />
          )}

          {visibleContacts.length === 0 ? (
            <p className="sc-chat-contact-empty">No available contacts.</p>
          ) : (
            visibleContacts.map((contact) => (
              <button
                key={contact._id}
                type="button"
                className={
                  "sc-chat-contact " +
                  (selectedUser === contact._id ? "active" : "")
                }
                onClick={() => setSelectedUser(contact._id)}
              >
                <div className="sc-chat-avatar">
                  {contact.avatar ? (
                    <img src={getAssetUrl(contact.avatar)} alt="" />
                  ) : (
                    (contact.name || "U").charAt(0).toUpperCase()
                  )}
                </div>

                <div className="sc-chat-contact-info">
                  <strong>{contact.name || "Team member"}</strong>

                  <span>
                    {contact._id === ownerId
                      ? "Workspace owner"
                      : contact.title || "Team member"}
                  </span>
                </div>
              </button>
            ))
          )}
        </aside>

        {selectedContact ? (
          <ChatConversation
            key={`${workspace._id}-${selectedContact._id}`}
            workspaceId={workspace._id}
            currentUserId={currentUserId}
            receiverId={selectedContact._id}
            type="private"
            title={selectedContact.name || "Private conversation"}
            subtitle="Private conversation"
          />
        ) : (
          <div className="sc-chat-no-contact">
            Select an available contact to start messaging.
          </div>
        )}
      </div>
    </section>
  );
}
