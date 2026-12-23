import api from "./api";

// Company operations

export const createCompany = async (details) => {
  const { data } = await api.post("/companies", details);

  return data.company;
};

export const getMyCompanies = async () => {
  const { data } = await api.get("/companies/my");

  return data.companies;
};

export const getCompanyById = async (id) => {
  const { data } = await api.get(`/companies/${id}`);

  return data;
};

export const updateCompany = async (id, details) => {
  const { data } = await api.put(`/companies/${id}`, details);

  return data.company;
};

// Workspace operations

export const requestWorkspace = async (details) => {
  const { data } = await api.post("/workspaces", details);

  return data.workspace;
};

export const getMyWorkspaces = async () => {
  const { data } = await api.get("/workspaces/my");

  return data;
};

export const getWorkspace = async (id) => {
  const { data } = await api.get(`/workspaces/${id}`);

  return data;
};

export const appointLeader = async (workspaceId, userId) => {
  const { data } = await api.put(`/workspaces/${workspaceId}/leader`, {
    userId,
  });

  return data;
};

export const requestLeave = async (workspaceId, reason = "") => {
  const { data } = await api.post(`/workspaces/${workspaceId}/leave`, {
    reason,
  });

  return data;
};

export const reviewLeave = async (workspaceId, userId, decision) => {
  const { data } = await api.put(`/workspaces/${workspaceId}/leave/${userId}`, {
    decision,
  });

  return data;
};

export const removeMember = async (workspaceId, userId) => {
  const { data } = await api.delete(
    `/workspaces/${workspaceId}/members/${userId}`,
  );

  return data;
};

// Admin workspace operations

export const getAdminWorkspaces = async (filters = {}) => {
  const { data } = await api.get("/workspaces/admin/all", {
    params: filters,
  });

  return data.workspaces;
};

export const reviewWorkspace = async (id, status, adminNote = "") => {
  const { data } = await api.put(`/workspaces/admin/${id}/review`, {
    status,
    adminNote,
  });

  return data.workspace;
};

export const updateWorkspaceStatus = async (id, status) => {
  const { data } = await api.put(`/workspaces/admin/${id}/status`, {
    status,
  });

  return data.workspace;
};

export const getAdminMembers = async (id) => {
  const { data } = await api.get(`/workspaces/admin/${id}/members`);

  return data.members;
};

export const adminRemoveMember = async (workspaceId, userId) => {
  const { data } = await api.delete(
    `/workspaces/admin/${workspaceId}/members/${userId}`,
  );

  return data;
};
