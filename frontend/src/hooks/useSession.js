import { useEffect, useState } from "react";

import { getToken, clearToken } from "../services/api";

import { getCurrentUser } from "../services/authService";

export default function useSession() {
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let requestVersion = 0;

    const verifySession = async () => {
      const version = ++requestVersion;

      setLoading(true);
      setError("");

      try {
        if (!getToken()) {
          if (active && version === requestVersion) {
            setUser(null);
          }

          return;
        }

        const currentUser = await getCurrentUser();

        if (active && version === requestVersion) {
          setUser(currentUser);
        }
      } catch (err) {
        if (active && version === requestVersion) {
          setUser(null);

          if (err.response?.status === 401) {
            clearToken();
          } else {
            setError("Unable to verify your session. Please try again.");
          }
        }
      } finally {
        if (active && version === requestVersion) {
          setLoading(false);
        }
      }
    };

    const handleExpired = () => {
      requestVersion++;

      if (active) {
        setUser(null);
        setLoading(false);
        setError("");
      }
    };

    const handleStorage = (event) => {
      if (event.key === "sc_token" || event.key === null) {
        verifySession();
      }
    };

    verifySession();

    window.addEventListener("sc:session-expired", handleExpired);

    window.addEventListener("sc:session-changed", verifySession);

    window.addEventListener("storage", handleStorage);

    return () => {
      active = false;

      window.removeEventListener("sc:session-expired", handleExpired);

      window.removeEventListener("sc:session-changed", verifySession);

      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  return {
    user,
    loading,
    error,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === "admin",
  };
}
