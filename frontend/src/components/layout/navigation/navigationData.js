export const EDITORIAL_ROUTES = ["/", "/about"];

export const PUBLIC_NAVIGATION = [
  {
    id: "home",
    number: "01",
    label: "Home",
    href: "/",
    description: "Discover IDEADOCK",
  },
  {
    id: "about",
    number: "02",
    label: "About",
    href: "/about",
    description: "The people and purpose behind IDEADOCK",
  },
];

export function normalizePath(pathname = "/") {
  return pathname.replace(/\/+$/, "") || "/";
}

export function isEditorialRoute(pathname) {
  return EDITORIAL_ROUTES.includes(normalizePath(pathname));
}

export function isNavigationActive(pathname, href) {
  const current = normalizePath(pathname);
  const target = normalizePath(href);

  if (target === "/") {
    return current === "/";
  }

  return current === target || current.startsWith(`${target}/`);
}

export function getAccountNavigation({
  currentUser,
  isAuthenticated,
  authLoading,
}) {
  if (authLoading) {
    return [];
  }

  if (!isAuthenticated || !currentUser) {
    return [
      {
        id: "login",
        label: "Sign in",
        href: "/login",
        primary: false,
      },
      {
        id: "register",
        label: "Join IDEADOCK",
        href: "/register",
        primary: true,
      },
    ];
  }

  let dashboardHref = "/account";

  if (currentUser.role === "admin") {
    dashboardHref = "/admin";
  } else if (currentUser.role === "company") {
    dashboardHref = "/company/dashboard";
  } else if (currentUser.role === "user") {
    dashboardHref = "/dashboard";
  }

  return [
    {
      id: "dashboard",
      label: "Dashboard",
      href: dashboardHref,
      primary: true,
    },
  ];
}
