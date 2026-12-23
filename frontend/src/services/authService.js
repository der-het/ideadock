import api, { setToken, clearToken } from "./api";

import { disconnectSocket } from "./socketService";

const notifySessionChanged = () => {
  window.dispatchEvent(new Event("sc:session-changed"));
};

const saveSession = (data) => {
  if (!data?.token || !data?.user) {
    throw new Error("Invalid authentication response.");
  }

  disconnectSocket();
  setToken(data.token);

  notifySessionChanged();

  return data;
};

export const login = async (email, password) => {
  const credentials = typeof email === "object" ? email : { email, password };

  const { data } = await api.post("/auth/login", credentials);

  return saveSession(data);
};

export const register = async (details) => {
  const accountType = details.accountType === "company" ? "company" : "user";

  const payload = {
    name: details.name,
    email: details.email,
    password: details.password,
    accountType,
  };

  if (accountType === "company") {
    payload.companyName = details.companyName;
    payload.companyWebsite = details.companyWebsite || "";

    payload.companyDescription = details.companyDescription || "";
  } else {
    if (details.title) {
      payload.title = details.title;
    }

    if (details.location) {
      payload.location = details.location;
    }

    if (details.skills) {
      payload.skills = details.skills;
    }

    if (details.bio) {
      payload.bio = details.bio;
    }
  }

  const { data } = await api.post("/auth/register", payload);

  return saveSession(data);
};

export const getCurrentUser = async () => {
  const { data } = await api.get("/auth/me");

  return data.user || data.data || data;
};

export const updateProfile = async (details) => {
  const { data } = await api.put("/auth/profile", details);

  notifySessionChanged();

  return data;
};

export const changePassword = async (currentPassword, newPassword) => {
  const payload =
    typeof currentPassword === "object"
      ? currentPassword
      : {
          currentPassword,
          newPassword,
        };

  const { data } = await api.put("/auth/change-password", payload);

  return data;
};

export const logout = () => {
  disconnectSocket();
  clearToken();

  sessionStorage.removeItem("sc_user");
  sessionStorage.removeItem("sc_bookmarks");

  notifySessionChanged();
};

export const getAccountDashboard = (user) => {
  if (user?.role === "admin") {
    return "/admin";
  }

  if (user?.role === "company") {
    return "/company/dashboard";
  }

  return "/dashboard";
};
