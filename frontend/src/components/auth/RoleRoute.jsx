import React from "react";

import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useApp } from "../../context/AppContext";

export const getDashboardPath = (user) => {
  switch (user?.role) {
    case "admin":
      return "/admin";

    case "company":
      return "/company/dashboard";

    default:
      return "/dashboard";
  }
};

export function SessionLoading() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <div className="w-9 h-9 rounded-full border-4 border-slate-200 border-t-blue-600 animate-spin" />

      <p className="text-sm text-slate-500">Loading your account...</p>
    </div>
  );
}

const companyRestrictedPaths = [
  "/my-jobs",
  "/received-applications",
  "/workspaces",
];

const requiresVerification = (pathname) =>
  companyRestrictedPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

export function RoleRoute({ roles = [], verifiedCompany = false, children }) {
  const { currentUser, authLoading } = useApp();

  const location = useLocation();

  if (authLoading) {
    return <SessionLoading />;
  }

  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (roles.length > 0 && !roles.includes(currentUser.role)) {
    return <Navigate to={getDashboardPath(currentUser)} replace />;
  }

  if (
    currentUser.role === "company" &&
    currentUser.verificationStatus !== "approved" &&
    (verifiedCompany || requiresVerification(location.pathname))
  ) {
    return (
      <Navigate
        to="/company/dashboard"
        replace
        state={{
          message: "Company verification is required to access this feature.",
        }}
      />
    );
  }

  return children || <Outlet />;
}

export function GuestOnlyRoute({ children }) {
  const { currentUser, authLoading } = useApp();

  const location = useLocation();

  if (authLoading) {
    return <SessionLoading />;
  }

  if (currentUser) {
    const requested = location.state?.from?.pathname;

    const search = location.state?.from?.search || "";

    const safeRequestedPath =
      typeof requested === "string" &&
      requested.startsWith("/") &&
      !requested.startsWith("//") &&
      !requested.startsWith("/register") &&
      requested !== "/login";

    const canReturn = currentUser.role === "user" && safeRequestedPath;

    return (
      <Navigate
        to={canReturn ? `${requested}${search}` : getDashboardPath(currentUser)}
        replace
      />
    );
  }

  return children || <Outlet />;
}

export function DashboardRedirect() {
  const { currentUser, authLoading } = useApp();

  if (authLoading) {
    return <SessionLoading />;
  }

  return (
    <Navigate
      to={currentUser ? getDashboardPath(currentUser) : "/login"}
      replace
    />
  );
}

export default RoleRoute;
