import React, { useEffect, useRef, useState } from "react";

import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

import {
  Menu,
  X,
  ChevronDown,
  UserRound,
  LogOut,
  Building2,
} from "lucide-react";

import { useApp } from "../../context/AppContext";
import { getAssetUrl } from "../../services/api";

import { getDashboardPath } from "../auth/RoleRoute";

const visitorLinks = [
  { label: "Home", path: "/" },
  { label: "About", path: "/about" },
  { label: "Ventures", path: "/browse" },
  { label: "Jobs", path: "/jobs" },
];

const individualLinks = [
  { label: "Ventures", path: "/browse" },
  { label: "Jobs", path: "/jobs" },
  { label: "Dashboard", path: "/dashboard" },
  { label: "My Applications", path: "/my-applications" },
  { label: "My Workspaces", path: "/workspaces" },
];

const companyLinks = [
  { label: "Dashboard", path: "/company/dashboard" },
  { label: "Manage Jobs", path: "/my-jobs" },
  { label: "Applicants", path: "/received-applications" },
  { label: "Workspaces", path: "/workspaces" },
];

const adminLinks = [
  { label: "Home", path: "/" },
  { label: "Admin Panel", path: "/admin" },
];

const navClass = ({ isActive }) =>
  `text-sm font-semibold transition-colors ${
    isActive ? "text-blue-600" : "text-slate-600 hover:text-blue-600"
  }`;

export default function Navbar() {
  const { currentUser, authLoading, logout } = useApp();

  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [founderOpen, setFounderOpen] = useState(false);

  const navRef = useRef(null);

  const role = currentUser?.role;

  const links =
    role === "company"
      ? companyLinks
      : role === "admin"
        ? adminLinks
        : role === "user"
          ? individualLinks
          : visitorLinks;

  const companyApproved = currentUser?.verificationStatus === "approved";

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
    setFounderOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setProfileOpen(false);
        setFounderOpen(false);
        setMobileOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setFounderOpen(false);
        setMobileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutside);

      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    setMobileOpen(false);
    navigate("/login", { replace: true });
  };

  const visibleLinks =
    role === "company" && !companyApproved ? companyLinks.slice(0, 1) : links;

  const dropdownLink =
    "block px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600";

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 bg-white border-b border-slate-200"
    >
      <div className="max-w-[1440px] mx-auto px-5 lg:px-8">
        <div className="h-[76px] flex items-center justify-between gap-5">
          <Link
            to={currentUser ? getDashboardPath(currentUser) : "/"}
            className="flex items-center gap-2 shrink-0"
          >
            <img src="/logo.svg" alt="IDEADOCK" className="h-9 w-auto" />
          </Link>

          <nav className="hidden xl:flex items-center gap-6">
            {visibleLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={navClass}
                end={link.path === "/"}
              >
                {link.label}
              </NavLink>
            ))}

            {role === "user" && (
              <div className="relative">
                <button
                  className="flex items-center gap-1 text-sm font-semibold text-slate-600"
                  onClick={() => {
                    setFounderOpen(!founderOpen);
                    setProfileOpen(false);
                  }}
                  aria-expanded={founderOpen}
                >
                  Founder
                  <ChevronDown size={15} />
                </button>

                {founderOpen && (
                  <div className="absolute top-full mt-4 right-0 w-56 rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden">
                    <Link to="/companies" className={dropdownLink}>
                      Startup companies
                    </Link>

                    <Link to="/my-jobs" className={dropdownLink}>
                      Manage recruitment
                    </Link>

                    <Link to="/received-applications" className={dropdownLink}>
                      Received applications
                    </Link>
                  </div>
                )}
              </div>
            )}
          </nav>

          <div className="flex items-center gap-3">
            {!authLoading && !currentUser && (
              <div className="hidden sm:flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-sm font-semibold text-slate-700 px-3 py-2"
                >
                  Sign in
                </Link>

                <Link
                  to="/register"
                  className="rounded-lg bg-blue-600 text-white px-5 py-3 text-sm font-semibold hover:bg-blue-700"
                >
                  Get started
                </Link>
              </div>
            )}

            {currentUser && (
              <div className="relative">
                <button
                  className="flex items-center gap-3"
                  onClick={() => {
                    setProfileOpen(!profileOpen);
                    setFounderOpen(false);
                  }}
                  aria-expanded={profileOpen}
                  aria-label="Account menu"
                >
                  <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center overflow-hidden">
                    {currentUser.avatar ? (
                      <img
                        src={getAssetUrl(currentUser.avatar)}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : role === "company" ? (
                      <Building2 size={20} />
                    ) : (
                      <UserRound size={20} />
                    )}
                  </div>

                  <div className="hidden md:block text-left">
                    <p className="text-sm font-semibold text-slate-800 max-w-36 truncate">
                      {role === "company"
                        ? currentUser.companyName || currentUser.name
                        : currentUser.name}
                    </p>

                    <p className="text-xs text-slate-500 capitalize">
                      {role === "user" ? "Individual" : role}
                    </p>
                  </div>

                  <ChevronDown size={15} className="text-slate-500" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-full mt-4 w-60 bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
                    <div className="p-4 border-b border-slate-100">
                      <p className="text-sm font-semibold truncate">
                        {currentUser.name}
                      </p>

                      <p className="text-xs text-slate-500 truncate">
                        {currentUser.email}
                      </p>
                    </div>

                    <Link
                      to={getDashboardPath(currentUser)}
                      className={dropdownLink}
                    >
                      Dashboard
                    </Link>

                    <Link to="/profile" className={dropdownLink}>
                      Account settings
                    </Link>

                    {role === "user" && (
                      <Link to="/my-applications" className={dropdownLink}>
                        My applications
                      </Link>
                    )}

                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 w-full text-left px-4 py-3 text-sm text-red-600 border-t border-slate-100 hover:bg-red-50"
                    >
                      <LogOut size={16} />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              className="xl:hidden p-2 text-slate-700"
              onClick={() => {
                setMobileOpen(!mobileOpen);
                setProfileOpen(false);
              }}
              aria-label="Toggle navigation"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="xl:hidden flex flex-col gap-4 py-5 border-t border-slate-100">
            {visibleLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={navClass}
                end={link.path === "/"}
              >
                {link.label}
              </NavLink>
            ))}

            {role === "user" && (
              <>
                <Link to="/companies" className="text-sm font-semibold">
                  Startup companies
                </Link>

                <Link to="/my-jobs" className="text-sm font-semibold">
                  Manage recruitment
                </Link>

                <Link
                  to="/received-applications"
                  className="text-sm font-semibold"
                >
                  Received applications
                </Link>
              </>
            )}

            {!currentUser && !authLoading && (
              <>
                <Link to="/login" className="text-sm font-semibold">
                  Sign in
                </Link>

                <Link
                  to="/register"
                  className="bg-blue-600 text-white rounded-lg px-4 py-3 text-sm font-semibold text-center"
                >
                  Create account
                </Link>
              </>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
