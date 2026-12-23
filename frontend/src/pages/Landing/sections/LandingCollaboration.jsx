import LandingRecruitment from "./LandingRecruitment";
import LandingWorkspace from "./LandingWorkspace";
import LandingCommunication from "./LandingCommunication";
import LandingTasks from "./LandingTasks";

import "./LandingCollaboration.css";

export default function LandingCollaboration({
  companyHref = "/register/company",
  companyLabel = "Get started as a company",
  workspaceHref = "/register",
  workspaceLabel = "Start your journey",
}) {
  return (
    <div className="id-landing-collaboration">
      <LandingRecruitment
        companyHref={companyHref}
        companyLabel={companyLabel}
      />

      <LandingWorkspace
        workspaceHref={workspaceHref}
        workspaceLabel={workspaceLabel}
      />

      <LandingCommunication />

      <LandingTasks />
    </div>
  );
}
