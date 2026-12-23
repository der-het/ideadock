import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import api, { getToken, setToken, getErrorMessage } from "../services/api";

import * as authService from "../services/authService";

import { disconnectSocket } from "../services/socketService";

const AppContext = createContext(null);

const normalizeUser = (user) => {
  if (!user) return null;

  const id = user._id || user.id;

  if (!id) return null;

  return {
    ...user,
    _id: id,
    id,
    role: user.role || "user",
    companyName: user.companyName || "",
    verificationStatus:
      user.verificationStatus || (user.role === "company" ? "pending" : null),
  };
};

const getArray = (data, keys = []) => {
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

const getId = (value) => String(value?._id || value?.id || value || "");

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  const [startups, setStartups] = useState([]);
  const [joinRequests, setJoinRequests] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  const sessionVersion = useRef(0);
  const startupVersion = useRef(0);
  const requestVersion = useRef(0);

  const userRef = useRef(null);

  const currentUserId = getId(currentUser);

  const clearUserState = useCallback(() => {
    sessionVersion.current += 1;
    requestVersion.current += 1;

    userRef.current = null;

    setCurrentUser(null);
    setJoinRequests([]);
    setBookmarks([]);
    setAuthLoading(false);
    setAuthError("");

    sessionStorage.removeItem("sc_user");
    sessionStorage.removeItem("sc_bookmarks");
  }, []);

  const storeUser = useCallback((rawUser) => {
    const user = normalizeUser(rawUser);

    if (!user) {
      throw new Error("Invalid user information.");
    }

    const previousId = getId(userRef.current);
    const nextId = getId(user);

    if (previousId !== nextId) {
      setJoinRequests([]);

      try {
        const saved = JSON.parse(
          localStorage.getItem(`sc_bookmarks_${nextId}`) || "[]",
        );

        setBookmarks(Array.isArray(saved) ? saved : []);
      } catch {
        setBookmarks([]);
      }
    }

    userRef.current = user;

    setCurrentUser(user);

    sessionStorage.setItem("sc_user", JSON.stringify(user));

    return user;
  }, []);

  const refreshSession = useCallback(
    async (showLoading = false) => {
      const token = getToken();
      const version = ++sessionVersion.current;

      if (!token) {
        clearUserState();
        return null;
      }

      if (showLoading || !userRef.current) {
        setAuthLoading(true);
      }

      setAuthError("");

      try {
        const response = await authService.getCurrentUser();

        if (version !== sessionVersion.current || token !== getToken()) {
          return null;
        }

        return storeUser(response.user || response);
      } catch (error) {
        if (version !== sessionVersion.current) {
          return null;
        }

        const status = error.response?.status;

        if (status === 401 || status === 403) {
          authService.logout();
          clearUserState();
        } else {
          setAuthError(
            getErrorMessage(error, "Unable to verify your session."),
          );
        }

        return null;
      } finally {
        if (version === sessionVersion.current) {
          setAuthLoading(false);
        }
      }
    },
    [clearUserState, storeUser],
  );

  useEffect(() => {
    refreshSession(true);

    const handleSessionChanged = () => {
      refreshSession(false);
    };

    const handleSessionExpired = () => {
      disconnectSocket();
      clearUserState();
    };

    const handleStorage = (event) => {
      if (event.key === "sc_token" || event.key === null) {
        disconnectSocket();
        clearUserState();
        refreshSession(true);
      }
    };

    window.addEventListener("sc:session-changed", handleSessionChanged);

    window.addEventListener("sc:session-expired", handleSessionExpired);

    window.addEventListener("storage", handleStorage);

    return () => {
      sessionVersion.current += 1;

      window.removeEventListener("sc:session-changed", handleSessionChanged);

      window.removeEventListener("sc:session-expired", handleSessionExpired);

      window.removeEventListener("storage", handleStorage);
    };
  }, [refreshSession, clearUserState]);

  const fetchStartups = useCallback(async (showLoading = true) => {
    const version = ++startupVersion.current;

    if (showLoading) {
      setLoading(true);
    }

    try {
      const { data } = await api.get("/startups");

      const records = getArray(data, ["data", "startups"]);

      if (version === startupVersion.current) {
        setStartups(records);
      }

      return records;
    } catch (error) {
      console.error("Unable to fetch startups:", error.message);

      return [];
    } finally {
      if (version === startupVersion.current) {
        setLoading(false);
      }
    }
  }, []);

  const fetchUserRequests = useCallback(async (userId) => {
    const user = userRef.current;
    const id = userId || getId(user);
    const token = getToken();

    if (!id || !token || user?.role !== "user") {
      setJoinRequests([]);
      return [];
    }

    const version = ++requestVersion.current;

    try {
      const { data } = await api.get(`/requests/user/${id}`);

      const records = getArray(data, ["data", "joinRequests", "requests"]);

      if (version === requestVersion.current && token === getToken()) {
        setJoinRequests(records);
      }

      return records;
    } catch (error) {
      console.error("Unable to fetch requests:", error.message);

      return [];
    }
  }, []);

  const syncData = useCallback(
    async (showLoading = false) => {
      const user = userRef.current;

      const operations = [fetchStartups(showLoading)];

      if (user?.role === "user") {
        operations.push(fetchUserRequests(getId(user)));
      }

      return Promise.all(operations);
    },
    [fetchStartups, fetchUserRequests],
  );

  useEffect(() => {
    if (authLoading) return;

    syncData(true);

    const handleRefresh = () => {
      if (document.visibilityState === "visible") {
        syncData(false);

        if (userRef.current?.role === "company") {
          refreshSession(false);
        }
      }
    };

    const interval = window.setInterval(handleRefresh, 15000);

    window.addEventListener("focus", handleRefresh);

    document.addEventListener("visibilitychange", handleRefresh);

    return () => {
      window.clearInterval(interval);

      window.removeEventListener("focus", handleRefresh);

      document.removeEventListener("visibilitychange", handleRefresh);

      startupVersion.current += 1;
      requestVersion.current += 1;
    };
  }, [authLoading, currentUserId, syncData, refreshSession]);

  const establishSession = useCallback(
    (data) => {
      if (!data?.token || !data?.user) {
        throw new Error("Invalid authentication response.");
      }

      disconnectSocket();

      sessionVersion.current += 1;
      requestVersion.current += 1;

      setToken(data.token);

      const user = storeUser(data.user);

      setAuthLoading(false);
      setAuthError("");

      window.dispatchEvent(new Event("sc:session-changed"));

      return {
        success: true,
        user,
      };
    },
    [storeUser],
  );

  const login = async (email, password) => {
    try {
      const credentials =
        typeof email === "object" ? email : { email, password };

      const { data } = await api.post("/auth/login", credentials);

      return establishSession(data);
    } catch (error) {
      return {
        success: false,
        message: getErrorMessage(error, "Unable to sign in."),
      };
    }
  };

  const register = async (details) => {
    try {
      const payload = {
        ...details,
        accountType: details.accountType === "company" ? "company" : "user",
      };

      delete payload.role;
      delete payload.verificationStatus;
      delete payload.verificationNote;
      delete payload.confirmPassword;
      delete payload._id;
      delete payload.id;

      const { data } = await api.post("/auth/register", payload);

      return establishSession(data);
    } catch (error) {
      return {
        success: false,
        message: getErrorMessage(error, "Unable to register account."),
      };
    }
  };

  const logout = useCallback(() => {
    authService.logout();
    clearUserState();
  }, [clearUserState]);

  const submitJoinRequest = async (startupId, roleId, roleTitle, note = "") => {
    const user = userRef.current;

    if (!user || user.role !== "user" || !getToken()) {
      return {
        success: false,
        message: "An individual account is required.",
      };
    }

    try {
      const payload = {
        startupId,
        roleRequested: roleTitle,
        message: note,
      };

      if (roleId) {
        payload.roleId = roleId;
      }

      const { data } = await api.post("/requests", payload);

      await fetchUserRequests(getId(user));

      return {
        success: true,
        data,
      };
    } catch (error) {
      return {
        success: false,
        message: getErrorMessage(error, "Unable to submit request."),
      };
    }
  };

  const updateProfile = async (details) => {
    try {
      const blockedFields = [
        "userId",
        "_id",
        "id",
        "role",
        "password",
        "accountType",
        "verificationStatus",
        "verificationNote",
        "companyName",
      ];

      let payload;

      if (details instanceof FormData) {
        payload = new FormData();

        for (const [key, value] of details.entries()) {
          if (!blockedFields.includes(key)) {
            payload.append(key, value);
          }
        }
      } else {
        payload = { ...details };

        blockedFields.forEach((field) => {
          delete payload[field];
        });
      }

      const token = getToken();

      const { data } = await api.put("/auth/profile", payload);

      if (token !== getToken()) {
        return {
          success: false,
          message: "Session changed.",
        };
      }

      const user = storeUser({
        ...userRef.current,
        ...(data.user || data.data || data),
      });

      return {
        success: true,
        user,
      };
    } catch (error) {
      return {
        success: false,
        message: getErrorMessage(error, "Unable to update profile."),
      };
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const data = await authService.changePassword(
        currentPassword,
        newPassword,
      );

      return {
        success: true,
        message: data.message || "Password changed successfully.",
      };
    } catch (error) {
      return {
        success: false,
        message: getErrorMessage(error, "Unable to change password."),
      };
    }
  };

  const toggleBookmark = (startupId) => {
    const id = getId(startupId);
    const userId = getId(userRef.current);

    if (!userId || !id) return;

    setBookmarks((previous) => {
      const exists = previous.some((item) => getId(item) === id);

      return exists
        ? previous.filter((item) => getId(item) !== id)
        : [...previous, id];
    });
  };

  useEffect(() => {
    if (!currentUserId) return;

    localStorage.setItem(
      `sc_bookmarks_${currentUserId}`,
      JSON.stringify(bookmarks),
    );

    sessionStorage.setItem("sc_bookmarks", JSON.stringify(bookmarks));
  }, [bookmarks, currentUserId]);

  const value = {
    currentUser,
    user: currentUser,
    currentUserId,

    authLoading,
    authError,

    isAuthenticated: Boolean(currentUser),
    isAdmin: currentUser?.role === "admin",
    isCompany: currentUser?.role === "company",
    isIndividual: currentUser?.role === "user",

    isVerifiedCompany:
      currentUser?.role === "company" &&
      currentUser?.verificationStatus === "approved",

    startups,
    joinRequests,
    bookmarks,
    loading,

    login,
    register,
    logout,
    refreshSession,

    updateProfile,
    changePassword,

    toggleBookmark,
    submitJoinRequest,

    fetchStartups,
    fetchUserRequests,
    syncData,
    setJoinRequests,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useApp must be used inside AppProvider.");
  }

  return context;
}

export default AppContext;
