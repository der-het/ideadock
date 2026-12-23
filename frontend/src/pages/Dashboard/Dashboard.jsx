import React from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  FileText,
  Users,
  UserCircle,
  ArrowUpRight,
  LayoutDashboard,
} from "lucide-react";

import { useApp } from "../../context/AppContext";

const shortcuts = [
  {
    title: "Explore Jobs",
    description: "Discover opportunities from verified companies.",
    icon: Briefcase,
    path: "/jobs",
  },
  {
    title: "My Applications",
    description: "Track your job applications and recruitment status.",
    icon: FileText,
    path: "/my-applications",
  },
  {
    title: "My Workspaces",
    description: "Collaborate with your team, manage tasks and communicate.",
    icon: Users,
    path: "/workspaces",
  },
  {
    title: "My Profile",
    description: "Manage your personal information and professional skills.",
    icon: UserCircle,
    path: "/profile",
  },
];

export default function Dashboard() {
  const { currentUser } = useApp();

  const name = currentUser?.name || currentUser?.fullName || "Member";

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 rounded-2xl border border-slate-200 bg-white p-8">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-indigo-600">
            <LayoutDashboard size={18} />
            MEMBER DASHBOARD
          </div>

          <h1 className="text-3xl font-bold text-slate-900">Welcome, {name}</h1>

          <p className="mt-3 text-slate-500">
            Discover opportunities, build professional connections and
            collaborate with your team on IDEADOCK.
          </p>
        </div>

        <h2 className="mb-5 text-xl font-bold text-slate-900">Quick Access</h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {shortcuts.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.path}
                to={item.path}
                className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg"
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                    <Icon size={25} />
                  </div>

                  <ArrowUpRight
                    size={20}
                    className="text-slate-400 group-hover:text-indigo-600"
                  />
                </div>

                <h3 className="text-lg font-bold text-slate-900">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  {item.description}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}
