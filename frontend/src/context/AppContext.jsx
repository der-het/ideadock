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

// ========================================
// USER NORMALIZATION
// ========================================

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

const getId = (value) => String(value?._id || value?.id || value || "");

// ========================================
// APP PROVIDER
// ========================================

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  const sessionVersion = useRef(0);
  const userRef = useRef(null);

  const currentUserId = getId(currentUser);

  // ========================================
  // CLEAR SESSION
  // ========================================

  const clearUserState = useCallback(() => {
    sessionVersion.current += 1;

    userRef.current = null;

    setCurrentUser(null);
    setAuthLoading(false);
    setAuthError("");

    sessionStorage.removeItem("sc_user");
    sessionStorage.removeItem("sc_bookmarks");
  }, []);

  // ========================================
  // STORE USER
  // ========================================

  const storeUser = useCallback((rawUser) => {
    const user = normalizeUser(rawUser);

    if (!user) {
      throw new Error("Invalid user information.");
    }

    userRef.current = user;

    setCurrentUser(user);

    sessionStorage.setItem("sc_user", JSON.stringify(user));

    return user;
  }, []);

  // ========================================
  // REFRESH SESSION
  // ========================================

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
          disconnectSocket();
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

  // ========================================
  // SESSION EVENT LISTENERS
  // ========================================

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

  // ========================================
  // COMPANY VERIFICATION REFRESH
  // ========================================

  useEffect(() => {
    if (authLoading || !currentUserId || currentUser?.role !== "company") {
      return;
    }

    const handleRefresh = () => {
      if (
        document.visibilityState === "visible" &&
        userRef.current?.role === "company"
      ) {
        refreshSession(false);
      }
    };

    const interval = window.setInterval(handleRefresh, 15000);

    window.addEventListener("focus", handleRefresh);

    document.addEventListener("visibilitychange", handleRefresh);

    return () => {
      window.clearInterval(interval);

      window.removeEventListener("focus", handleRefresh);

      document.removeEventListener("visibilitychange", handleRefresh);
    };
  }, [authLoading, currentUserId, currentUser?.role, refreshSession]);

  // ========================================
  // ESTABLISH AUTHENTICATED SESSION
  // ========================================

  const establishSession = useCallback(
    (data) => {
      if (!data?.token || !data?.user) {
        throw new Error("Invalid authentication response.");
      }

      disconnectSocket();

      sessionVersion.current += 1;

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

  // ========================================
  // LOGIN
  // ========================================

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

  // ========================================
  // REGISTER
  // ========================================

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

  // ========================================
  // LOGOUT
  // ========================================

  const logout = useCallback(() => {
    disconnectSocket();
    authService.logout();
    clearUserState();
  }, [clearUserState]);

  // ========================================
  // UPDATE PROFILE
  // ========================================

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

      if (data?.success === false) {
        return {
          success: false,
          message: data.message || "Unable to update profile.",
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

  // ========================================
  // CHANGE PASSWORD
  // ========================================

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const data = await authService.changePassword(
        currentPassword,
        newPassword,
      );

      if (data?.success === false) {
        return {
          success: false,
          message: data.message || "Unable to change password.",
        };
      }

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

  // ========================================
  // CONTEXT VALUES
  // ========================================

  const value = {
    currentUser,
    user: currentUser,
    currentUserId,

    authLoading,
    authError,

    loading: authLoading,

    isAuthenticated: Boolean(currentUser),

    isAdmin: currentUser?.role === "admin",

    isCompany: currentUser?.role === "company",

    isIndividual: currentUser?.role === "user",

    isVerifiedCompany:
      currentUser?.role === "company" &&
      currentUser?.verificationStatus === "approved",

    login,
    register,
    logout,
    refreshSession,

    updateProfile,
    changePassword,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// ========================================
// CUSTOM HOOK
// ========================================

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useApp must be used inside AppProvider.");
  }

  return context;
}

export default AppContext;
