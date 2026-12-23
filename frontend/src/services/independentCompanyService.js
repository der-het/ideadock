import api from "./api";

export const registerCompany = async (details) => {
  const { data } = await api.post("/auth/register", {
    ...details,
    accountType: "company",
  });

  return data;
};

export const getIndependentCompany = async () => {
  const { data } = await api.get("/companies/independent/me");

  return data;
};

export const updateIndependentCompany = async (details) => {
  const { data } = await api.put("/companies/independent/me", details);

  return data.company;
};

export const getPublicCompany = async (id) => {
  const { data } = await api.get(`/companies/public/${id}`);

  return data.company;
};

export const getCompanyAccounts = async (filters = {}) => {
  const { data } = await api.get("/companies/admin/accounts", {
    params: filters,
  });

  return data;
};

export const getCompanyVerificationStats = async () => {
  const { data } = await api.get("/companies/admin/accounts/stats");

  return data.stats;
};

export const getCompanyAccountById = async (id) => {
  const { data } = await api.get(`/companies/admin/accounts/${id}`);

  return data;
};

export const reviewCompanyAccount = async (id, status, note = "") => {
  const { data } = await api.put(`/companies/admin/accounts/${id}/review`, {
    status,
    note,
  });

  return data;
};
