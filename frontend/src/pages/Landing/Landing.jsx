import { lazy, Suspense, useEffect } from "react";

import LandingOpening from "./sections/LandingOpening";

import LandingSectionBoundary from "./sections/LandingSectionBoundary";

import DeferredLandingSection, {
  LandingSectionSkeleton,
} from "./sections/DeferredLandingSection";

import useLandingNavigation from "../../hooks/animation/useLandingNavigation";

import "./Landing.css";

const LandingFeatureStory = lazy(
  () => import("./sections/LandingFeatureStory"),
);

const LandingCollaboration = lazy(
  () => import("./sections/LandingCollaboration"),
);

const LandingJourneyExperience = lazy(
  () => import("./sections/LandingJourneyExperience"),
);

const LandingClosing = lazy(() => import("./sections/LandingClosing"));

export default function Landing() {
  const navigation = useLandingNavigation();

  useEffect(() => {
    const previousTitle = document.title;

    document.title = "IDEADOCK — Find Your People. Build More.";

    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <main
      id="ideadock-landing"
      className="id-experience id-landing-page"
      aria-label="IDEADOCK home"
    >
      <a className="id-landing-skip-link" href="#ideadock-main-content">
        Skip to main content
      </a>

      <div
        id="ideadock-main-content"
        className="id-landing-main-content"
        tabIndex={-1}
      >
        {/* =====================================
            01–03
            ARRIVAL, HERO AND VISUAL GALLERY
        ===================================== */}

        <LandingSectionBoundary
          name="Find your people. Build more."
          description={
            "Discover opportunities, connect with people and contribute through shared workspaces."
          }
          href={navigation.primaryHref}
          linkLabel={navigation.primaryLabel}
        >
          <Suspense
            fallback={
              <LandingSectionSkeleton
                label="Preparing IDEADOCK"
                minHeight="100svh"
              />
            }
          >
            <LandingOpening {...navigation} navigation={navigation} />
          </Suspense>
        </LandingSectionBoundary>

        {/* =====================================
            04–05
            MECHANICAL CORE AND DISCOVERY
        ===================================== */}

        <DeferredLandingSection
          name="Inside IDEADOCK"
          description={
            "Explore the connected systems behind opportunities and job discovery."
          }
          minHeight="1000px"
          rootMargin="1400px 0px"
          fallbackHref="/jobs"
          fallbackLabel="Discover opportunities"
          className="id-landing-story-group"
        >
          <LandingFeatureStory {...navigation} navigation={navigation} />
        </DeferredLandingSection>

        {/* =====================================
            06–09
            RECRUITMENT, WORKSPACES,
            COMMUNICATION AND TASKS
        ===================================== */}

        <DeferredLandingSection
          name="Connected collaboration"
          description={
            "Bring recruitment, people, communication and responsibilities into a connected workflow."
          }
          minHeight="1400px"
          rootMargin="1200px 0px"
          fallbackHref={navigation.primaryHref}
          fallbackLabel={navigation.primaryLabel}
          className="id-landing-collaboration-group"
        >
          <LandingCollaboration {...navigation} navigation={navigation} />
        </DeferredLandingSection>

        {/* =====================================
            10–12
            PINNED JOURNEY, HORIZONTAL
            GALLERY AND COMPARISON
        ===================================== */}

        <DeferredLandingSection
          name="Your IDEADOCK journey"
          description={
            "Discover how opportunities can lead to recruitment, shared workspaces and collective progress."
          }
          minHeight="1200px"
          rootMargin="1600px 0px"
          fallbackHref="/jobs"
          fallbackLabel="Start exploring"
          className="id-landing-journey-group"
        >
          <LandingJourneyExperience />
        </DeferredLandingSection>

        {/* =====================================
            13–15
            PHYSICS, CONVERGENCE
            AND CINEMATIC CLOSING
        ===================================== */}

        <DeferredLandingSection
          name="Your next possibility"
          description={
            "Find your next direction through opportunities and connected collaboration."
          }
          minHeight="1000px"
          rootMargin="1200px 0px"
          fallbackHref={navigation.primaryHref}
          fallbackLabel={navigation.primaryLabel}
          className="id-landing-closing-group"
        >
          <LandingClosing
            primaryHref={navigation.primaryHref}
            primaryLabel={navigation.primaryLabel}
            secondaryHref={navigation.secondaryHref}
            secondaryLabel={navigation.secondaryLabel}
            aboutHref={navigation.aboutHref}
          />
        </DeferredLandingSection>
      </div>
    </main>
  );
}
