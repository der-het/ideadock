import api from "./api";

export const getWorkspaceDetails = async (workspaceId) => {
  const { data } = await api.get(`/workspaces/${workspaceId}`);

  return data.data || data;
};

export const appointTeamLeader = async (workspaceId, userId) => {
  const { data } = await api.put(`/workspaces/${workspaceId}/leader`, {
    userId,
  });

  return data;
};

export const requestWorkspaceLeave = async (workspaceId, reason = "") => {
  const { data } = await api.post(`/workspaces/${workspaceId}/leave`, {
    reason,
  });

  return data;
};

export const reviewWorkspaceLeave = async (workspaceId, userId, status) => {
  const decisions = {
    approved: "approve",
    rejected: "reject",
    approve: "approve",
    reject: "reject",
  };

  const decision = decisions[status];

  if (!decision) {
    throw new Error("Invalid membership decision.");
  }

  const { data } = await api.put(`/workspaces/${workspaceId}/leave/${userId}`, {
    decision,
  });

  return data;
};

export const removeWorkspaceMember = async (workspaceId, userId) => {
  const { data } = await api.delete(
    `/workspaces/${workspaceId}/members/${userId}`,
  );

  return data;
};
