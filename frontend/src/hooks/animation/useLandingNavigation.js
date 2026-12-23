import { useApp } from "../../context/AppContext";

export default function useLandingNavigation() {
  const {
    currentUser,
    authLoading,
    isAuthenticated,
    isAdmin,
    isCompany,
    isVerifiedCompany,
  } = useApp();

  const authenticated = Boolean(isAuthenticated || currentUser);

  const role = currentUser?.role;

  const admin = Boolean(isAdmin || role === "admin");

  const company = Boolean(isCompany || role === "company");

  const navigation = {
    primaryHref: "/register",
    primaryLabel: "Find your people",

    secondaryHref: "/jobs",
    secondaryLabel: "Explore opportunities",

    aboutHref: "/about",

    dashboardHref: "/account",

    jobsHref: "/jobs",

    registerHref: "/register",

    loginHref: "/login",

    individualHref: "/register/individual",

    companyHref: "/register/company",

    authenticated,

    authLoading: Boolean(authLoading),

    isAdmin: admin,

    isCompany: company,

    isVerifiedCompany: Boolean(isVerifiedCompany),
  };

  if (authLoading) {
    return {
      ...navigation,

      primaryHref: "/account",

      primaryLabel: "Continue to IDEADOCK",
    };
  }

  if (!authenticated) {
    return navigation;
  }

  if (admin) {
    return {
      ...navigation,

      primaryHref: "/admin",

      primaryLabel: "Admin dashboard",

      dashboardHref: "/admin",

      secondaryHref: "/jobs",

      secondaryLabel: "Explore opportunities",
    };
  }

  if (company) {
    return {
      ...navigation,

      primaryHref: "/company/dashboard",

      primaryLabel: "Company dashboard",

      dashboardHref: "/company/dashboard",

      secondaryHref: isVerifiedCompany ? "/my-jobs" : "/profile",

      secondaryLabel: isVerifiedCompany
        ? "Manage opportunities"
        : "View company profile",

      companyHref: "/company/dashboard",

      individualHref: "/jobs",
    };
  }

  return {
    ...navigation,

    primaryHref: "/dashboard",

    primaryLabel: "Open your dashboard",

    dashboardHref: "/dashboard",

    secondaryHref: "/jobs",

    secondaryLabel: "Explore opportunities",

    individualHref: "/dashboard",

    companyHref: "/jobs",
  };
}
