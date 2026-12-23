import AboutPurpose from "./AboutPurpose";
import AboutProblem from "./AboutProblem";
import AboutSolution from "./AboutSolution";

import "./AboutNarrative.css";

export default function AboutNarrative({ jobsHref = "/jobs" }) {
  return (
    <div className="id-about-narrative">
      <AboutPurpose />

      <AboutProblem />

      <AboutSolution jobsHref={jobsHref} />
    </div>
  );
}
