import LandingPlayground from "./LandingPlayground";
import LandingConvergence from "./LandingConvergence";
import LandingFinalCTA from "./LandingFinalCTA";

import "./LandingClosing.css";

export default function LandingClosing({
  primaryHref = "/register",
  primaryLabel = "Find your people",
  secondaryHref = "/jobs",
  secondaryLabel = "Explore opportunities",
  aboutHref = "/about",
}) {
  return (
    <div className="id-landing-closing">
      <LandingPlayground />

      <LandingConvergence />

      <LandingFinalCTA
        primaryHref={primaryHref}
        primaryLabel={primaryLabel}
        secondaryHref={secondaryHref}
        secondaryLabel={secondaryLabel}
        aboutHref={aboutHref}
      />
    </div>
  );
}
