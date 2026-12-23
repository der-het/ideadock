import { Github, Twitter, Linkedin, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { useApp } from "../../context/AppContext";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { currentUser } = useApp();

  const isAdmin = currentUser?.role === "admin";
  const isCompany = currentUser?.role === "company";

  const companyApproved = currentUser?.verificationStatus === "approved";

  const platformLinks = [
    { label: "Home", path: "/" },
    { label: "About IDEADOCK", path: "/about" },
    { label: "Explore Jobs", path: "/jobs" },
  ];

  const guestLinks = [
    { label: "Create Account", path: "/register" },
    { label: "Sign In", path: "/login" },
  ];

  const memberLinks = [
    { label: "My Dashboard", path: "/dashboard" },
    { label: "My Applications", path: "/my-applications" },
    { label: "My Workspaces", path: "/workspaces" },
    { label: "My Profile", path: "/profile" },
  ];

  const companyLinks = [
    {
      label: "Company Dashboard",
      path: "/company/dashboard",
    },

    ...(companyApproved
      ? [
          {
            label: "Manage Jobs",
            path: "/my-jobs",
          },
          {
            label: "Received Applications",
            path: "/received-applications",
          },
          {
            label: "My Workspaces",
            path: "/workspaces",
          },
        ]
      : []),

    {
      label: "Account Settings",
      path: "/profile",
    },
  ];

  const adminLinks = [
    {
      label: "Admin Console",
      path: "/admin",
    },
    {
      label: "Manage Companies",
      path: "/admin/companies",
    },
    {
      label: "Manage Workspaces",
      path: "/admin/workspaces",
    },
  ];

  const ecosystemLinks = !currentUser
    ? guestLinks
    : isAdmin
      ? adminLinks
      : isCompany
        ? companyLinks
        : memberLinks;

  return (
    <footer className="bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-12">
          {/* BRAND BLOCK */}

          <div className="sm:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center">
                <img
                  src="/logo.svg"
                  alt="IDEADOCK Logo"
                  className="w-full h-full object-contain"
                />
              </div>

              <span className="font-extrabold text-lg text-gray-900 tracking-tight">
                IDEADOCK
              </span>
            </Link>

            <p className="text-gray-500 text-sm max-w-sm mb-4 leading-relaxed">
              Connecting talented individuals with verified companies through
              professional recruitment and meaningful collaboration.
            </p>

            <p className="text-gray-500 text-sm max-w-sm mb-6 leading-relaxed">
              Discover job opportunities, recruit skilled professionals, manage
              dedicated team workspaces, and achieve shared goals with IDEADOCK.
            </p>

            {/* SOCIAL ICONS */}

            <div className="flex items-center gap-3">
              <span className="p-2 text-gray-400 rounded-lg" title="Twitter">
                <Twitter className="w-4 h-4" />
              </span>

              <span className="p-2 text-gray-400 rounded-lg" title="LinkedIn">
                <Linkedin className="w-4 h-4" />
              </span>

              <span className="p-2 text-gray-400 rounded-lg" title="GitHub">
                <Github className="w-4 h-4" />
              </span>
            </div>
          </div>

          {/* PLATFORM LINKS */}

          <div>
            <h5 className="text-xs font-bold uppercase tracking-widest text-gray-900 mb-4 font-mono">
              Explore Platform
            </h5>

            <ul className="space-y-3 text-sm">
              {platformLinks.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="text-gray-500 hover:text-black transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ACCOUNT LINKS */}

          <div>
            <h5 className="text-xs font-bold uppercase tracking-widest text-gray-900 mb-4 font-mono">
              {currentUser ? "Your Account" : "Get Started"}
            </h5>

            <ul className="space-y-3 text-sm">
              {ecosystemLinks.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="text-gray-500 hover:text-black transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* FOOTER BOTTOM */}

        <div className="border-t border-gray-100 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-400 font-medium font-mono">
            &copy; {currentYear} IDEADOCK. All rights reserved.
          </p>

          <p className="text-xs text-gray-400 flex items-center gap-1">
            Engineered with{" "}
            <Heart className="w-3 h-3 text-red-500 fill-red-500" /> for teams
            worldwide.
          </p>
        </div>
      </div>
    </footer>
  );
}
