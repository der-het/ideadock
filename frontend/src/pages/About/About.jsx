import { lazy, useEffect } from "react";

import { useApp } from "../../context/AppContext";

import AboutOpening from "./sections/AboutOpening";

import AboutSectionBoundary from "./AboutSectionBoundary";

import DeferredAboutSection from "./DeferredAboutSection";

import "./About.css";

const AboutNarrative = lazy(() => import("./sections/AboutNarrative"));

const AboutTeamExperience = lazy(
  () => import("./sections/AboutTeamExperience"),
);

const AboutEngineeringExperience = lazy(
  () => import("./sections/AboutEngineeringExperience"),
);

const AboutClosing = lazy(() => import("./sections/AboutClosing"));

function getAboutActions({ currentUser, isAuthenticated }) {
  if (!isAuthenticated || !currentUser) {
    return {
      primaryHref: "/register",
      primaryLabel: "Join IDEADOCK",

      secondaryHref: "/jobs",
      secondaryLabel: "Explore opportunities",

      homeHref: "/",
    };
  }

  if (currentUser.role === "admin") {
    return {
      primaryHref: "/admin",
      primaryLabel: "Open admin dashboard",

      secondaryHref: "/jobs",
      secondaryLabel: "Explore opportunities",

      homeHref: "/",
    };
  }

  if (currentUser.role === "company") {
    return {
      primaryHref: "/company/dashboard",
      primaryLabel: "Open company dashboard",

      secondaryHref: "/jobs",
      secondaryLabel: "Explore opportunities",

      homeHref: "/",
    };
  }

  return {
    primaryHref: "/dashboard",
    primaryLabel: "Open your dashboard",

    secondaryHref: "/jobs",
    secondaryLabel: "Explore opportunities",

    homeHref: "/",
  };
}

export default function About() {
  const { currentUser, isAuthenticated, authLoading } = useApp();

  const actions = getAboutActions({
    currentUser,
    isAuthenticated,
  });

  const primaryHref = authLoading ? null : actions.primaryHref;

  useEffect(() => {
    const previousTitle = document.title;

    document.title = "About IDEADOCK — Ideas Need People";

    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <main
      id="ideadock-about"
      className="id-about-page id-experience"
      aria-label="About IDEADOCK"
    >
      {/* =========================================
          ACCESSIBLE SECTION NAVIGATION
      ========================================= */}

      <nav
        className="id-about-skip-navigation"
        aria-label="About page sections"
      >
        <a href="#id-about-narrative-group">Skip to our purpose</a>

        <a href="#id-about-team-group">Skip to our team</a>

        <a href="#id-about-engineering-group">Skip to our engineering</a>

        <a href="#id-about-closing-group">Skip to our future</a>
      </nav>

      {/* =========================================
          01 — IDENTITY
          02 — COLLECTIVE POTENTIAL
      ========================================= */}

      <div
        id="id-about-opening-group"
        className="id-about-section-group id-about-opening-group"
      >
        <AboutSectionBoundary label="Identity and collective potential">
          <AboutOpening
            primaryHref={primaryHref}
            primaryLabel={actions.primaryLabel}
            secondaryHref={actions.secondaryHref}
            secondaryLabel={actions.secondaryLabel}
            homeHref={actions.homeHref}
          />
        </AboutSectionBoundary>
      </div>

      {/* =========================================
          03 — PURPOSE
          04 — PROBLEM
          05 — SOLUTION
      ========================================= */}

      <DeferredAboutSection
        anchorId="id-about-narrative-group"
        label="Our purpose, problem and solution"
        minHeight={1100}
        rootMargin="1000px 0px"
        className="id-about-section-group id-about-narrative-group"
      >
        <AboutNarrative />
      </DeferredAboutSection>

      {/* =========================================
          06 — THE CREATORS
          07 — INDIVIDUAL PROFILES
      ========================================= */}

      <DeferredAboutSection
        anchorId="id-about-team-group"
        label="The people behind IDEADOCK"
        minHeight={1000}
        rootMargin="1000px 0px"
        className="id-about-section-group id-about-team-group"
      >
        <AboutTeamExperience />
      </DeferredAboutSection>

      {/* =========================================
          08 — PHILOSOPHY
          09 — ENGINEERING
          10 — TECHNOLOGY
      ========================================= */}

      <DeferredAboutSection
        anchorId="id-about-engineering-group"
        label="Our philosophy and engineering"
        minHeight={1100}
        rootMargin="1000px 0px"
        className="id-about-section-group id-about-engineering-group"
      >
        <AboutEngineeringExperience />
      </DeferredAboutSection>

      {/* =========================================
          11 — FUTURE VISION
          12 — CINEMATIC CLOSING
      ========================================= */}

      <DeferredAboutSection
        anchorId="id-about-closing-group"
        label="Our future and closing"
        minHeight={1000}
        rootMargin="1000px 0px"
        className="id-about-section-group id-about-closing-group"
      >
        <AboutClosing
          primaryHref={primaryHref}
          primaryLabel={actions.primaryLabel}
          secondaryHref={actions.secondaryHref}
          secondaryLabel={actions.secondaryLabel}
          homeHref={actions.homeHref}
        />
      </DeferredAboutSection>
    </main>
  );
}
