import React, { useEffect } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useLocation,
} from "react-router-dom";

import { AppProvider } from "./context/AppContext.jsx";

// Layout
import Navbar from "./components/layout/Navbar.jsx";
import Footer from "./components/layout/Footer.jsx";

// Authentication
import Login from "./pages/Login/Login.jsx";
import Register from "./pages/Register/Register.jsx";
import RegisterSelection from "./pages/Register/RegisterSelection.jsx";

import {
  RoleRoute,
  GuestOnlyRoute,
  DashboardRedirect,
} from "./components/auth/RoleRoute.jsx";

// Public pages
import Landing from "./pages/Landing/Landing.jsx";
import About from "./pages/About/About.jsx";
import BrowseStartups from "./pages/BrowseStartups/BrowseStartups.jsx";
import StartupDetails from "./pages/StartupDetails/StartupDetails.jsx";

// Individual account
import Dashboard from "./pages/Dashboard/Dashboard.jsx";
import Profile from "./pages/Profile/Profile.jsx";

// Recruitment
import BrowseJobs from "./pages/jobs/BrowseJobs.jsx";
import JobDetails from "./pages/jobs/JobDetails.jsx";
import MyApplications from "./pages/jobs/MyApplications.jsx";
import MyJobs from "./pages/jobs/MyJobs.jsx";
import ReceivedApplications from "./pages/jobs/ReceivedApplications.jsx";

// Independent company accounts
import CompanyRegister from "./pages/company/CompanyRegister.jsx";
import CompanyDashboard from "./pages/company/CompanyDashboard.jsx";

// Legacy startup companies
import MyCompanies from "./pages/company/MyCompanies.jsx";
import CompanyDetails from "./pages/company/CompanyDetails.jsx";

// Workspaces
import MyWorkspaces from "./pages/company/MyWorkspaces.jsx";
import WorkspaceDashboard from "./pages/workspace/WorkspaceDashboard.jsx";

// Administration
import AdminLayout from "./components/admin/AdminLayout/AdminLayout.jsx";
import ManageUsers from "./pages/Admin/ManageUsers/ManageUsers.jsx";
import ManageStartupIdeas from "./pages/Admin/ManageStartupIdeas/ManageStartupIdeas.jsx";
import ManageCategories from "./pages/Admin/ManageCategories/ManageCategories.jsx";
import ManageJoinRequests from "./pages/Admin/ManageJoinRequests/ManageJoinRequests.jsx";
import Reports from "./pages/Admin/Reports/Reports.jsx";
import ManageWorkspaces from "./pages/Admin/ManageWorkspaces.jsx";
import ManageCompanies from "./pages/Admin/ManageCompanies.jsx";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function NotFound() {
  return (
    <main className="min-h-[65vh] flex flex-col items-center justify-center px-5 text-center">
      <h1 className="text-7xl font-bold text-blue-600">404</h1>

      <h2 className="text-2xl font-semibold mt-4">Page not found</h2>

      <p className="text-slate-500 mt-3">The requested page does not exist.</p>

      <Link to="/" className="mt-6 px-6 py-3 rounded-lg bg-blue-600 text-white">
        Back to home
      </Link>
    </main>
  );
}

function ApplicationRoutes() {
  const { pathname } = useLocation();

  const isAuthPage =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname.startsWith("/register/");

  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");

  return (
    <>
      <ScrollToTop />

      {!isAuthPage && <Navbar />}

      <Routes>
        {/* Public pages */}

        <Route path="/" element={<Landing />} />

        <Route path="/about" element={<About />} />

        <Route path="/browse" element={<BrowseStartups />} />

        <Route path="/startup/:id" element={<StartupDetails />} />

        <Route path="/jobs" element={<BrowseJobs />} />

        <Route path="/jobs/:id" element={<JobDetails />} />

        {/* Registration and login */}

        <Route element={<GuestOnlyRoute />}>
          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<RegisterSelection />} />

          <Route path="/register/individual" element={<Register />} />

          <Route path="/register/company" element={<CompanyRegister />} />
        </Route>

        {/* Automatic account dashboard */}

        <Route path="/account" element={<DashboardRedirect />} />

        {/* Individual accounts */}

        <Route element={<RoleRoute roles={["user"]} />}>
          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/startup" element={<Dashboard />} />

          <Route path="/my-applications" element={<MyApplications />} />

          {/* Preserve existing startup companies */}

          <Route path="/companies" element={<MyCompanies />} />

          <Route path="/companies/:id" element={<CompanyDetails />} />
        </Route>

        {/* Independent company accounts */}

        <Route element={<RoleRoute roles={["company"]} />}>
          <Route path="/company/dashboard" element={<CompanyDashboard />} />
        </Route>

        {/* Shared recruitment management */}

        <Route element={<RoleRoute roles={["user", "company"]} />}>
          <Route path="/my-jobs" element={<MyJobs />} />

          <Route
            path="/received-applications"
            element={<ReceivedApplications />}
          />

          <Route path="/workspaces" element={<MyWorkspaces />} />

          <Route path="/workspaces/:id" element={<WorkspaceDashboard />} />
        </Route>

        {/* Account settings */}

        <Route element={<RoleRoute />}>
          <Route path="/profile" element={<Profile />} />
        </Route>

        {/* Administrator */}

        <Route element={<RoleRoute roles={["admin"]} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="startups" replace />} />

            <Route path="startups" element={<ManageStartupIdeas />} />

            <Route path="users" element={<ManageUsers />} />

            <Route path="companies" element={<ManageCompanies />} />

            <Route path="categories" element={<ManageCategories />} />

            <Route path="requests" element={<ManageJoinRequests />} />

            <Route path="workspaces" element={<ManageWorkspaces />} />

            <Route path="reports" element={<Reports />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>

      {!isAuthPage && !isAdminPage && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ApplicationRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
