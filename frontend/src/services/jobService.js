import api from "./api";

const extractArray = (data, keys) => {
  if (Array.isArray(data)) {
    return data;
  }

  for (const key of keys) {
    if (Array.isArray(data?.[key])) {
      return data[key];
    }
  }

  return [];
};

export const getJobCompanyName = (job) =>
  job?.company?.name ||
  job?.companyName ||
  job?.startup?.startupName ||
  job?.startup?.name ||
  "Company";

export const getJobs = async (filters = {}) => {
  const { data } = await api.get("/jobs", {
    params: filters,
  });

  return {
    ...data,
    jobs: extractArray(data, ["jobs", "data"]),
  };
};

export const getJobById = async (id) => {
  const { data } = await api.get(`/jobs/${id}`);

  return data.job || data.data || data;
};

export const getMyJobs = async (filters = {}) => {
  const { data } = await api.get("/jobs/my", { params: filters });

  return extractArray(data, ["jobs", "data"]);
};

export const createJob = async (details) => {
  const { data } = await api.post("/jobs", details);

  return data.job || data.data || data;
};

export const updateJob = async (id, details) => {
  const { data } = await api.put(`/jobs/${id}`, details);

  return data.job || data.data || data;
};

export const closeJob = async (id) => {
  const { data } = await api.delete(`/jobs/${id}`);

  return data.job || data.data || data;
};

export const applyForJob = async (details) => {
  const { data } = await api.post("/applications", details);

  return data.application || data.data || data;
};

export const getMyApplications = async (filters = {}) => {
  const { data } = await api.get("/applications/my", { params: filters });

  return extractArray(data, ["applications", "data"]);
};

export const getReceivedApplications = async (filters = {}) => {
  const { data } = await api.get("/applications/received", { params: filters });

  return extractArray(data, ["applications", "data"]);
};

export const reviewApplication = async (id, status, decisionNote = "") => {
  const { data } = await api.put(`/applications/${id}/status`, {
    status,
    decisionNote,
  });

  return data.application || data.data || data;
};

export const withdrawApplication = async (id) => {
  const { data } = await api.put(`/applications/${id}/withdraw`);

  return data.application || data.data || data;
};
