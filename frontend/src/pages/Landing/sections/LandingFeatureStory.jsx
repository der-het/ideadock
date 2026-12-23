import LandingCore from "./LandingCore";

import LandingDiscovery from "./LandingDiscovery";

import "./LandingStory.css";

export default function LandingFeatureStory({
  jobsHref = "/jobs",
  companyHref = "/register/company",
  companyLabel = "Register your company",
}) {
  return (
    <div className="id-landing-feature-story">
      <LandingCore />

      <LandingDiscovery
        jobsHref={jobsHref}
        companyHref={companyHref}
        companyLabel={companyLabel}
      />
    </div>
  );
}
