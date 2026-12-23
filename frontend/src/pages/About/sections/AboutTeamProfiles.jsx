import { useRef, useState } from "react";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";

import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Code2,
  Monitor,
  ShieldCheck,
  Check,
  Asterisk,
} from "lucide-react";

import KineticHeading from "../../../components/animations/typography/KineticHeading";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import SpotlightCard from "../../../components/animations/interaction/SpotlightCard";

import Magnetic from "../../../components/animations/interaction/Magnetic";

import LivingGlass from "../../../components/animations/transitions/LivingGlass";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import AboutTeamPortrait from "./AboutTeamPortrait";

import { TEAM_MEMBERS, getTeamMember } from "./teamData";

const ROLE_ICONS = {
  code: Code2,
  interface: Monitor,
  quality: ShieldCheck,
};

function ProfileOption({
  member,
  active,
  hovered,
  onSelect,
  onHover,
  onLeave,
  onKeyDown,
  buttonRef,
}) {
  return (
    <motion.button
      layout
      ref={buttonRef}
      type="button"
      id={`id-team-tab-${member.id}`}
      role="tab"
      aria-selected={active}
      aria-controls="id-about-team-profile-panel"
      tabIndex={active ? 0 : -1}
      className={["id-about-team-profile-option", active ? "is-active" : ""]
        .filter(Boolean)
        .join(" ")}
      onClick={() => onSelect(member.id)}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") {
          onHover(member.id);
        }
      }}
      onPointerLeave={onLeave}
      onKeyDown={onKeyDown}
    >
      <div className="id-about-team-profile-thumbnail">
        {!active ? (
          <AboutTeamPortrait
            member={member}
            active={hovered}
            layoutId={`team-portrait-${member.id}`}
          />
        ) : (
          <span className="id-about-team-active-thumbnail">
            {member.initials}
          </span>
        )}
      </div>

      <div className="id-about-team-profile-option-copy">
        <span>CREATOR / {member.number}</span>

        <strong>{member.name}</strong>

        <small>{member.shortRole}</small>
      </div>

      <ArrowUpRight size={21} strokeWidth={1.5} aria-hidden="true" />
    </motion.button>
  );
}

function ProfileDetails({ member, reducedMotion }) {
  const Icon = ROLE_ICONS[member.icon] ?? Code2;

  return (
    <motion.div
      key={member.id}
      className="id-about-team-profile-details"
      initial={{
        opacity: 0,
        y: reducedMotion ? 0 : 24,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      exit={{
        opacity: 0,
        y: reducedMotion ? 0 : -16,
      }}
      transition={{
        duration: reducedMotion ? 0 : 0.35,
      }}
    >
      <div className="id-about-team-profile-role">
        <div className="id-about-team-profile-role-icon">
          <Icon size={25} strokeWidth={1.6} aria-hidden="true" />
        </div>

        <div>
          <span>PROJECT RESPONSIBILITY</span>

          <strong>{member.role}</strong>
        </div>
      </div>

      <div className="id-about-team-profile-heading">
        <span>CREATOR / {member.number}</span>

        <h3>{member.name}</h3>
      </div>

      <h4>{member.headline}</h4>

      <p>{member.description}</p>

      <div className="id-about-team-profile-focus">
        <span>AREAS OF FOCUS</span>

        <div className="id-about-team-profile-focus-list">
          {member.focus.map((item, index) => (
            <motion.div
              key={item}
              className="id-about-team-profile-focus-item"
              initial={{
                opacity: 0,
                x: reducedMotion ? 0 : 15,
              }}
              animate={{
                opacity: 1,
                x: 0,
              }}
              transition={{
                duration: reducedMotion ? 0 : 0.3,
                delay: reducedMotion ? 0 : 0.1 + index * 0.08,
              }}
            >
              <Check size={16} strokeWidth={2} aria-hidden="true" />

              <span>{item}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function AboutTeamProfiles({
  selectedId = TEAM_MEMBERS[0].id,
  onSelect,
}) {
  const [hoveredId, setHoveredId] = useState(null);

  const buttonRefs = useRef({});

  const { reducedMotion, allowPointerEffects } = useMotionPreferences();

  const selected = getTeamMember(selectedId) ?? TEAM_MEMBERS[0];

  const selectedIndex = TEAM_MEMBERS.findIndex(
    (member) => member.id === selected.id,
  );

  function selectByIndex(index, moveFocus = false) {
    const total = TEAM_MEMBERS.length;

    const normalized = (index + total) % total;

    const member = TEAM_MEMBERS[normalized];

    setHoveredId(null);

    onSelect(member.id);

    if (moveFocus) {
      buttonRefs.current[member.id]?.focus();
    }
  }

  function handleKeyboard(event) {
    let nextIndex;

    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        nextIndex = selectedIndex + 1;
        break;

      case "ArrowLeft":
      case "ArrowUp":
        nextIndex = selectedIndex - 1;
        break;

      case "Home":
        nextIndex = 0;
        break;

      case "End":
        nextIndex = TEAM_MEMBERS.length - 1;
        break;

      default:
        return;
    }

    event.preventDefault();

    selectByIndex(nextIndex, true);
  }

  return (
    <section
      id="ideadock-about-profiles"
      className="id-about-team-profiles"
      aria-labelledby="id-about-profiles-title"
    >
      <div className="id-about-team-container">
        <ScrollReveal effect="fade">
          <div className="id-about-team-topline id-about-team-topline-light">
            <span>IDEADOCK / INDIVIDUAL PERSPECTIVES</span>

            <span>ABOUT US / 07</span>
          </div>
        </ScrollReveal>

        <header className="id-about-team-profiles-header">
          <div>
            <ScrollReveal effect="fade">
              <div className="id-about-team-eyebrow id-about-team-eyebrow-light">
                <span />
                DIFFERENT RESPONSIBILITIES
              </div>
            </ScrollReveal>

            <div id="id-about-profiles-title">
              <KineticHeading
                as="h2"
                lines={[
                  "MEET THE",
                  {
                    text: "CREATORS.",
                    outline: true,
                  },
                ]}
                split="chars"
              />
            </div>
          </div>

          <ScrollReveal effect="slide" distance={25}>
            <p>
              Explore the people and responsibilities behind our collaborative
              project.
            </p>
          </ScrollReveal>
        </header>

        <LayoutGroup id="ideadock-team-profiles">
          <div className="id-about-team-profile-layout">
            <div
              role="tablist"
              aria-label="Development team members"
              aria-orientation="vertical"
              className="id-about-team-profile-options"
            >
              {TEAM_MEMBERS.map((member) => (
                <ProfileOption
                  key={member.id}
                  member={member}
                  active={selected.id === member.id}
                  hovered={hoveredId === member.id}
                  onSelect={(id) => {
                    setHoveredId(null);
                    onSelect(id);
                  }}
                  onHover={(id) => {
                    if (allowPointerEffects) {
                      setHoveredId(id);
                    }
                  }}
                  onLeave={() => {
                    setHoveredId(null);
                  }}
                  onKeyDown={handleKeyboard}
                  buttonRef={(element) => {
                    buttonRefs.current[member.id] = element;
                  }}
                />
              ))}
            </div>

            <div
              id="id-about-team-profile-panel"
              role="tabpanel"
              aria-labelledby={`id-team-tab-${selected.id}`}
              tabIndex={0}
              className="id-about-team-profile-panel"
            >
              <LivingGlass
                className="id-about-team-profile-glass"
                blur={18}
                radius={28}
                reflection
              >
                <SpotlightCard
                  className="id-about-team-profile-surface"
                  radius={350}
                  color="rgba(37, 99, 235, 0.09)"
                >
                  <div className="id-about-team-profile-main">
                    <motion.div layout className="id-about-team-profile-large">
                      <AboutTeamPortrait
                        key={selected.id}
                        member={selected}
                        active
                        expanded
                        layoutId={`team-portrait-${selected.id}`}
                      />
                    </motion.div>

                    <AnimatePresence mode="wait" initial={false}>
                      <ProfileDetails
                        key={selected.id}
                        member={selected}
                        reducedMotion={reducedMotion}
                      />
                    </AnimatePresence>
                  </div>

                  <div className="id-about-team-profile-navigation">
                    <div className="id-about-team-profile-counter">
                      <strong>
                        {String(selectedIndex + 1).padStart(2, "0")}
                      </strong>

                      <span>
                        / {String(TEAM_MEMBERS.length).padStart(2, "0")}
                      </span>
                    </div>

                    <div className="id-about-team-profile-arrows">
                      <Magnetic strength={0.18} maxDistance={10}>
                        <button
                          type="button"
                          aria-label="Previous team member"
                          onClick={() => {
                            selectByIndex(selectedIndex - 1);
                          }}
                        >
                          <ArrowLeft size={20} />
                        </button>
                      </Magnetic>

                      <Magnetic strength={0.18} maxDistance={10}>
                        <button
                          type="button"
                          aria-label="Next team member"
                          onClick={() => {
                            selectByIndex(selectedIndex + 1);
                          }}
                        >
                          <ArrowRight size={20} />
                        </button>
                      </Magnetic>
                    </div>
                  </div>
                </SpotlightCard>
              </LivingGlass>
            </div>
          </div>
        </LayoutGroup>

        <div
          className="id-about-team-sr-only"
          aria-live="polite"
          aria-atomic="true"
        >
          Selected profile: {selected.name}, {selected.role}
        </div>

        <ScrollReveal effect="mask" direction="up">
          <div className="id-about-team-profile-statement">
            <Asterisk size={65} strokeWidth={1.4} aria-hidden="true" />

            <p>
              Different perspectives.
              <span> A shared purpose.</span>
            </p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
