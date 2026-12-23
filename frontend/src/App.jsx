import React, {
  lazy,
  useEffect,
} from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useLocation,
} from "react-router-dom";

// Application state
import { AppProvider } from "./context/AppContext.jsx";

// Global animation system
import { MotionProvider } from "./components/animations/MotionProvider.jsx";

// Editorial page transitions
import EditorialRouteExperience from "./components/layout/transitions/EditorialRouteExperience.jsx";

// Shared layout
import Navbar from "./components/layout/Navbar.jsx";
import Footer from "./components/layout/Footer.jsx";

// Route loading and recovery
import LazyRoute from "./components/routing/LazyRoute.jsx";

// Authentication guards
import {
  RoleRoute,
  GuestOnlyRoute,
  DashboardRedirect,
} from "./components/auth/RoleRoute.jsx";

// Immediate public entry page
import Landing from "./pages/Landing/Landing.jsx";

// Public pages
const About = lazy(() =>
  import("./pages/About/About.jsx")
);

// Authentication
const Login = lazy(() =>
  import("./pages/Login/Login.jsx")
);

const Register = lazy(() =>
  import("./pages/Register/Register.jsx")
);

const RegisterSelection = lazy(() =>
  import("./pages/Register/RegisterSelection.jsx")
);

// Individual accounts
const Dashboard = lazy(() =>
  import("./pages/Dashboard/Dashboard.jsx")
);

const Profile = lazy(() =>
  import("./pages/Profile/Profile.jsx")
);

// Recruitment
const BrowseJobs = lazy(() =>
  import("./pages/jobs/BrowseJobs.jsx")
);

const JobDetails = lazy(() =>
  import("./pages/jobs/JobDetails.jsx")
);

const MyApplications = lazy(() =>
  import("./pages/jobs/MyApplications.jsx")
);

const MyJobs = lazy(() =>
  import("./pages/jobs/MyJobs.jsx")
);

const ReceivedApplications = lazy(() =>
  import("./pages/jobs/ReceivedApplications.jsx")
);

// Company accounts
const CompanyRegister = lazy(() =>
  import("./pages/company/CompanyRegister.jsx")
);

const CompanyDashboard = lazy(() =>
  import("./pages/company/CompanyDashboard.jsx")
);

// Workspaces
const MyWorkspaces = lazy(() =>
  import("./pages/company/MyWorkspaces.jsx")
);

const WorkspaceDashboard = lazy(() =>
  import("./pages/workspace/WorkspaceDashboard.jsx")
);

// Administration
const AdminLayout = lazy(() =>
  import("./components/admin/AdminLayout/AdminLayout.jsx")
);

const ManageUsers = lazy(() =>
  import("./pages/Admin/ManageUsers/ManageUsers.jsx")
);

const ManageCategories = lazy(() =>
  import("./pages/Admin/ManageCategories/ManageCategories.jsx")
);

const Reports = lazy(() =>
  import("./pages/Admin/Reports/Reports.jsx")
);

const ManageWorkspaces = lazy(() =>
  import("./pages/Admin/ManageWorkspaces.jsx")
);

const ManageCompanies = lazy(() =>
  import("./pages/Admin/ManageCompanies.jsx")
);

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
      <h1 className="text-7xl font-bold text-blue-600">
        404
      </h1>

      <h2 className="text-2xl font-semibold mt-4">
        Page not found
      </h2>

      <p className="text-slate-500 mt-3">
        The requested page does not exist.
      </p>

      <Link
        to="/"
        className="mt-6 px-6 py-3 rounded-lg bg-blue-600 text-white"
      >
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

  const isAdminPage =
    pathname === "/admin" ||
    pathname.startsWith("/admin/");

  return (
    <>
      <ScrollToTop />

      {!isAuthPage && <Navbar />}

      <Routes>
        {/* Public pages */}

        <Route
          path="/"
          element={<Landing />}
        />

        <Route
          path="/about"
          element={
            <LazyRoute label="Loading our story">
              <About />
            </LazyRoute>
          }
        />

        <Route
          path="/jobs"
          element={
            <LazyRoute label="Finding opportunities">
              <BrowseJobs />
            </LazyRoute>
          }
        />

        <Route
          path="/jobs/:id"
          element={
            <LazyRoute label="Loading opportunity">
              <JobDetails />
            </LazyRoute>
          }
        />

        {/* Authentication */}

        <Route element={<GuestOnlyRoute />}>
          <Route
            path="/login"
            element={
              <LazyRoute label="Loading sign in">
                <Login />
              </LazyRoute>
            }
          />

          <Route
            path="/register"
            element={
              <LazyRoute label="Preparing registration">
                <RegisterSelection />
              </LazyRoute>
            }
          />

          <Route
            path="/register/individual"
            element={
              <LazyRoute label="Loading registration">
                <Register />
              </LazyRoute>
            }
          />

          <Route
            path="/register/company"
            element={
              <LazyRoute label="Loading company registration">
                <CompanyRegister />
              </LazyRoute>
            }
          />
        </Route>

        {/* Account redirect */}

        <Route
          path="/account"
          element={<DashboardRedirect />}
        />

        {/* Individual accounts */}

        <Route element={<RoleRoute roles={["user"]} />}>
          <Route
            path="/dashboard"
            element={
              <LazyRoute label="Loading your dashboard">
                <Dashboard />
              </LazyRoute>
            }
          />

          <Route
            path="/my-applications"
            element={
              <LazyRoute label="Loading your applications">
                <MyApplications />
              </LazyRoute>
            }
          />
        </Route>

        {/* Company accounts */}

        <Route element={<RoleRoute roles={["company"]} />}>
          <Route
            path="/company/dashboard"
            element={
              <LazyRoute label="Loading company dashboard">
                <CompanyDashboard />
              </LazyRoute>
            }
          />

          <Route
            path="/my-jobs"
            element={
              <LazyRoute label="Loading your opportunities">
                <MyJobs />
              </LazyRoute>
            }
          />

          <Route
            path="/received-applications"
            element={
              <LazyRoute label="Loading received applications">
                <ReceivedApplications />
              </LazyRoute>
            }
          />
        </Route>

        {/* Shared workspaces */}

        <Route
          element={
            <RoleRoute roles={["user", "company"]} />
          }
        >
          <Route
            path="/workspaces"
            element={
              <LazyRoute label="Loading your workspaces">
                <MyWorkspaces />
              </LazyRoute>
            }
          />

          <Route
            path="/workspaces/:id"
            element={
              <LazyRoute label="Preparing workspace">
                <WorkspaceDashboard />
              </LazyRoute>
            }
          />
        </Route>

        {/* Account settings */}

        <Route element={<RoleRoute />}>
          <Route
            path="/profile"
            element={
              <LazyRoute label="Loading your profile">
                <Profile />
              </LazyRoute>
            }
          />
        </Route>

        {/* Administrator */}

        <Route element={<RoleRoute roles={["admin"]} />}>
          <Route
            path="/admin"
            element={
              <LazyRoute label="Loading administration">
                <AdminLayout />
              </LazyRoute>
            }
          >
            <Route
              index
              element={<Navigate to="companies" replace />}
            />

            <Route
              path="users"
              element={
                <LazyRoute label="Loading users">
                  <ManageUsers />
                </LazyRoute>
              }
            />

            <Route
              path="companies"
              element={
                <LazyRoute label="Loading companies">
                  <ManageCompanies />
                </LazyRoute>
              }
            />

            <Route
              path="categories"
              element={
                <LazyRoute label="Loading categories">
                  <ManageCategories />
                </LazyRoute>
              }
            />

            <Route
              path="workspaces"
              element={
                <LazyRoute label="Loading workspace management">
                  <ManageWorkspaces />
                </LazyRoute>
              }
            />

            <Route
              path="reports"
              element={
                <LazyRoute label="Loading reports">
                  <Reports />
                </LazyRoute>
              }
            />
          </Route>
        </Route>

        {/* Unknown routes */}

        <Route
          path="*"
          element={<NotFound />}
        />
      </Routes>

      {!isAuthPage && !isAdminPage && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <MotionProvider>
          <EditorialRouteExperience>
            <ApplicationRoutes />
          </EditorialRouteExperience>
        </MotionProvider>
      </BrowserRouter>
    </AppProvider>
  );
}
