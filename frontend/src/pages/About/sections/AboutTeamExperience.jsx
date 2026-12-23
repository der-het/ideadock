import { useState } from "react";

import AboutTeam from "./AboutTeam";

import AboutTeamProfiles from "./AboutTeamProfiles";

import { TEAM_MEMBERS, getTeamMember } from "./teamData";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import "./AboutTeam.css";

export default function AboutTeamExperience() {
  const [selectedId, setSelectedId] = useState(TEAM_MEMBERS[0].id);

  const { reducedMotion } = useMotionPreferences();

  function selectMember(id) {
    if (!getTeamMember(id)) {
      return;
    }

    setSelectedId(id);
  }

  function scrollToProfiles() {
    const target = document.getElementById("ideadock-about-profiles");

    target?.scrollIntoView({
      behavior: reducedMotion ? "instant" : "smooth",

      block: "start",
    });
  }

  function handleEditorialSelect(id) {
    selectMember(id);

    scrollToProfiles();
  }

  return (
    <div className="id-about-team-experience">
      <AboutTeam
        onSelect={handleEditorialSelect}
        onExplore={scrollToProfiles}
      />

      <AboutTeamProfiles selectedId={selectedId} onSelect={selectMember} />
    </div>
  );
}
