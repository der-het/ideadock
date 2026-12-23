import AboutFuture from "./AboutFuture";

import AboutFinalCTA from "./AboutFinalCTA";

import "./AboutClosing.css";

export default function AboutClosing({
  primaryHref = "/register",
  primaryLabel = "Join IDEADOCK",
  secondaryHref = "/jobs",
  secondaryLabel = "Explore opportunities",
  homeHref = "/",
}) {
  return (
    <div className="id-about-closing">
      <AboutFuture />

      <AboutFinalCTA
        primaryHref={primaryHref}
        primaryLabel={primaryLabel}
        secondaryHref={secondaryHref}
        secondaryLabel={secondaryLabel}
        homeHref={homeHref}
      />
    </div>
  );
}
