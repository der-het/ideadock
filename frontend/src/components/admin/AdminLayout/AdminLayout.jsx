import { NavLink, Outlet } from "react-router-dom";
import {
  Lightbulb,
  Users,
  UserPlus,
  Tags,
  Building2,
  LayoutDashboard,
  BarChart3,
} from "lucide-react";

export default function AdminLayout() {
  const navItems = [
    {
      label: "Manage Startup Ideas",
      path: "/admin/startups",
      icon: Lightbulb,
    },
    {
      label: "Manage Users",
      path: "/admin/users",
      icon: Users,
    },
    {
      label: "Categories",
      path: "/admin/categories",
      icon: Tags,
    },
    {
      label: "Join Requests",
      path: "/admin/requests",
      icon: UserPlus,
    },
    {
      label: "Companies",
      path: "/admin/companies",
      icon: Building2,
    },
    {
      label: "Workspaces",
      path: "/admin/workspaces",
      icon: LayoutDashboard,
    },
    {
      label: "Reports",
      path: "/admin/reports",
      icon: BarChart3,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col">
      {/* Admin Navigation */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col gap-3">
          {/* Admin Console Label */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-100">
              ADMIN CONSOLE
            </span>
          </div>

          {/* Horizontal Navigation */}
          <nav
            aria-label="Admin navigation"
            className="flex items-center gap-2 overflow-x-auto pb-1"
          >
            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex shrink-0 items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                      isActive
                        ? "bg-blue-50 text-blue-600 font-extrabold shadow-2xs"
                        : "text-gray-600 hover:text-black hover:bg-gray-50"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? "text-blue-600" : "text-gray-400"
                        }`}
                      />

                      <span>{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Admin Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white border border-gray-100 rounded-2xl p-4 sm:p-8 shadow-2xs min-h-[calc(100vh-180px)]">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
