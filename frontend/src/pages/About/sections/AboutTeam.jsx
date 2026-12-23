import { ArrowDownRight, ArrowUpRight, Asterisk } from "lucide-react";

import KineticHeading from "../../../components/animations/typography/KineticHeading";

import SplitText from "../../../components/animations/typography/SplitText";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import Parallax from "../../../components/animations/scroll/Parallax";

import TiltCard from "../../../components/animations/interaction/TiltCard";

import Magnetic from "../../../components/animations/interaction/Magnetic";

import AmbientField from "../../../components/animations/transitions/AmbientField";

import FloatingLayer from "../../../components/animations/transitions/FloatingLayer";

import AboutTeamPortrait from "./AboutTeamPortrait";

import { TEAM_MEMBERS } from "./teamData";

function TeamEditorialCard({ member, reverse = false, onSelect }) {
  return (
    <Parallax
      distance={65}
      direction="vertical"
      reverse={reverse}
      smooth
      className="id-about-team-parallax"
    >
      <ScrollReveal effect="mask" direction="up" duration={1.1}>
        <TiltCard
          maxTilt={6}
          hoverScale={1.015}
          glare
          glareOpacity={0.12}
          className="id-about-team-editorial-tilt"
        >
          <button
            type="button"
            className="id-about-team-editorial-card"
            onClick={() => onSelect(member.id)}
            aria-label={`Explore ${member.name}'s profile`}
          >
            <AboutTeamPortrait member={member} />

            <div className="id-about-team-editorial-meta">
              <div>
                <strong>{member.name}</strong>

                <span>{member.role}</span>
              </div>

              <span className="id-about-team-editorial-number">
                / {member.number}
              </span>
            </div>
          </button>
        </TiltCard>
      </ScrollReveal>
    </Parallax>
  );
}

function TeamEditorialNote() {
  return (
    <ScrollReveal effect="fade" duration={1}>
      <div className="id-about-team-editorial-note">
        <FloatingLayer amplitude={8} horizontal={3} rotation={6} duration={7}>
          <Asterisk size={65} strokeWidth={1.3} aria-hidden="true" />
        </FloatingLayer>

        <span>DIFFERENT DISCIPLINES.</span>

        <strong>One shared direction.</strong>

        <p>
          A collaborative academic project built through development, design and
          quality assurance.
        </p>
      </div>
    </ScrollReveal>
  );
}

export default function AboutTeam({ onSelect, onExplore }) {
  return (
    <section
      id="ideadock-about-team"
      className="id-about-team-editorial"
      aria-labelledby="id-about-team-title"
    >
      <AmbientField density={16} color="#93c5fd" opacity={0.13} dark />

      <div className="id-about-team-container">
        <ScrollReveal effect="fade">
          <div className="id-about-team-topline">
            <span>IDEADOCK / THE PEOPLE</span>

            <span>ABOUT US / 06</span>
          </div>
        </ScrollReveal>

        <div className="id-about-team-editorial-grid">
          <div className="id-about-team-editorial-copy">
            <ScrollReveal effect="fade">
              <div className="id-about-team-eyebrow">
                <span />
                THE PEOPLE BEHIND THE PLATFORM
              </div>
            </ScrollReveal>

            <div id="id-about-team-title">
              <KineticHeading
                as="h2"
                lines={[
                  "A TEAM",
                  {
                    text: "BEHIND",
                    outline: true,
                  },
                  "THE TEAMS.",
                ]}
                split="chars"
                lineDelay={0.16}
              />
            </div>

            <p className="id-about-team-editorial-intro">
              <SplitText
                text="IDEADOCK is the result of three students bringing different responsibilities together around a shared project."
                split="words"
                stagger={0.035}
                duration={0.8}
              />
            </p>

            <ScrollReveal effect="slide" distance={30} delay={0.15}>
              <div className="id-about-team-facts">
                <div>
                  <strong>03</strong>

                  <span>TEAM MEMBERS</span>
                </div>

                <div>
                  <strong>01</strong>

                  <span>SHARED PROJECT</span>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal effect="slide" distance={25} delay={0.2}>
              <Magnetic strength={0.2} maxDistance={15}>
                <button
                  type="button"
                  className="id-about-team-explore"
                  onClick={onExplore}
                >
                  Meet the creators
                  <ArrowDownRight size={20} aria-hidden="true" />
                </button>
              </Magnetic>
            </ScrollReveal>

            <div
              className="id-about-team-editorial-decoration"
              aria-hidden="true"
            >
              <ArrowUpRight size={100} strokeWidth={0.7} />
            </div>
          </div>

          <div className="id-about-team-editorial-gallery">
            <div className="id-about-team-editorial-column">
              <TeamEditorialCard member={TEAM_MEMBERS[0]} onSelect={onSelect} />

              <TeamEditorialNote />
            </div>

            <div className="id-about-team-editorial-column id-about-team-editorial-column-offset">
              <TeamEditorialCard
                member={TEAM_MEMBERS[1]}
                reverse
                onSelect={onSelect}
              />

              <TeamEditorialCard
                member={TEAM_MEMBERS[2]}
                reverse
                onSelect={onSelect}
              />
            </div>
          </div>
        </div>

        <ScrollReveal effect="fade">
          <div className="id-about-team-editorial-footer">
            <span>BCA / MINOR PROJECT</span>

            <span>BUILT THROUGH COLLABORATION</span>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
