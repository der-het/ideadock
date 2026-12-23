import api from "./api";

const getId = (value) => String(value?._id || value?.id || value || "");

const extractStartups = (data) => {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.startups)) {
    return data.startups;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  return [];
};

export const getApprovedStartups = async () => {
  const { data } = await api.get("/startups");

  return extractStartups(data);
};

export const getMyApprovedStartups = async () => {
  const [startupResponse, userResponse] = await Promise.all([
    api.get("/startups"),
    api.get("/auth/me"),
  ]);

  const user =
    userResponse.data.user || userResponse.data.data || userResponse.data;

  const userId = getId(user);

  return extractStartups(startupResponse.data).filter((startup) => {
    const ownerId = getId(startup.user || startup.owner || startup.userId);

    return ownerId === userId && startup.status === "approved";
  });
};

export const getStartupById = async (id) => {
  const { data } = await api.get(`/startups/${id}`);

  return data.startup || data.data || data;
};
