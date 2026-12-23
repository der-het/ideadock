import LandingJourney from "./LandingJourney";
import LandingHorizontal from "./LandingHorizontal";
import LandingComparison from "./LandingComparison";

import "./LandingJourney.css";

export default function LandingJourneyExperience() {
  return (
    <div className="id-landing-journey-experience">
      <LandingJourney />

      <LandingHorizontal />

      <LandingComparison />
    </div>
  );
}
