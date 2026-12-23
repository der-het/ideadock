import { useState } from "react";

import { AnimatePresence, motion } from "motion/react";

import {
  Monitor,
  Server,
  Database,
  Sparkles,
  GitBranch,
  ArrowUpRight,
  Code2,
  Asterisk,
} from "lucide-react";

import KineticHeading from "../../../components/animations/typography/KineticHeading";

import VelocityMarquee from "../../../components/animations/typography/VelocityMarquee";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import SpotlightCard from "../../../components/animations/interaction/SpotlightCard";

import TiltCard from "../../../components/animations/interaction/TiltCard";

import FloatingLayer from "../../../components/animations/transitions/FloatingLayer";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import { TECHNOLOGY_GROUPS } from "./engineeringData";

const TECHNOLOGY_ICONS = {
  interface: Monitor,
  services: Server,
  data: Database,
  experience: Sparkles,
  development: GitBranch,
};

function TechnologyCard({ group, index, selected, onSelect }) {
  const Icon = TECHNOLOGY_ICONS[group.icon] ?? Code2;

  return (
    <ScrollReveal
      effect="slide"
      distance={30}
      delay={index * 0.06}
      className="id-technology-card-wrapper"
    >
      <TiltCard
        maxTilt={5}
        hoverScale={1.015}
        glare
        glareOpacity={0.12}
        className="id-technology-card-tilt"
      >
        <SpotlightCard
          className={["id-technology-card", selected ? "is-selected" : ""]
            .filter(Boolean)
            .join(" ")}
          radius={300}
          color="rgba(37,99,235,0.12)"
        >
          <button
            type="button"
            className="id-technology-card-button"
            aria-pressed={selected}
            onClick={() => onSelect(group.id)}
          >
            <div className="id-technology-card-topline">
              <span>STACK / {group.number}</span>

              <ArrowUpRight size={21} strokeWidth={1.5} aria-hidden="true" />
            </div>

            <FloatingLayer
              amplitude={5}
              horizontal={2}
              rotation={2}
              duration={6 + index}
              className="id-technology-icon-wrapper"
            >
              <div className="id-technology-card-icon">
                <Icon size={40} strokeWidth={1.35} aria-hidden="true" />
              </div>
            </FloatingLayer>

            <div className="id-technology-card-copy">
              <h3>{group.title}</h3>

              <p>{group.description}</p>
            </div>

            <div className="id-technology-tags">
              {group.technologies.map((technology) => (
                <span key={technology}>{technology}</span>
              ))}
            </div>
          </button>
        </SpotlightCard>
      </TiltCard>
    </ScrollReveal>
  );
}

function TechnologyFocus({ group, reducedMotion }) {
  const Icon = TECHNOLOGY_ICONS[group.icon] ?? Code2;

  return (
    <div className="id-technology-focus" aria-live="polite" aria-atomic="true">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={group.id}
          className="id-technology-focus-content"
          initial={{
            opacity: 0,
            y: reducedMotion ? 0 : 15,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          exit={{
            opacity: 0,
            y: reducedMotion ? 0 : -10,
          }}
          transition={{
            duration: reducedMotion ? 0 : 0.3,
          }}
        >
          <div className="id-technology-focus-icon">
            <Icon size={32} strokeWidth={1.5} aria-hidden="true" />
          </div>

          <div className="id-technology-focus-copy">
            <span>TECHNOLOGY FOCUS / {group.number}</span>

            <strong>{group.title}</strong>

            <p>{group.description}</p>
          </div>

          <div className="id-technology-focus-tools">
            {group.technologies.map((technology) => (
              <span key={technology}>{technology}</span>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function AboutTechnology() {
  const [selectedId, setSelectedId] = useState(TECHNOLOGY_GROUPS[0].id);

  const { reducedMotion } = useMotionPreferences();

  const selectedGroup =
    TECHNOLOGY_GROUPS.find((group) => group.id === selectedId) ??
    TECHNOLOGY_GROUPS[0];

  return (
    <section
      id="ideadock-about-technology"
      className="id-engineering-section id-technology-section"
      aria-labelledby="id-technology-title"
    >
      <div className="id-engineering-container">
        <ScrollReveal effect="fade">
          <div className="id-engineering-topline">
            <span>IDEADOCK / TECHNOLOGY</span>

            <span>ABOUT US / 10</span>
          </div>
        </ScrollReveal>

        <header className="id-engineering-header">
          <div>
            <div className="id-engineering-eyebrow">
              <span />
              THE TOOLS BEHIND THE EXPERIENCE
            </div>

            <div id="id-technology-title">
              <KineticHeading
                as="h2"
                lines={[
                  "MODERN TOOLS.",
                  {
                    text: "SHARED VISION.",
                    outline: true,
                  },
                ]}
                split="chars"
              />
            </div>
          </div>

          <ScrollReveal effect="slide" distance={25}>
            <p>
              A combination of application technologies, development tools and
              interactive experience libraries supports the IDEADOCK project.
            </p>
          </ScrollReveal>
        </header>

        <div className="id-technology-grid">
          {TECHNOLOGY_GROUPS.map((group, index) => (
            <TechnologyCard
              key={group.id}
              group={group}
              index={index}
              selected={selectedId === group.id}
              onSelect={setSelectedId}
            />
          ))}

          <ScrollReveal
            effect="scale"
            delay={0.2}
            className="id-technology-editorial-wrapper"
          >
            <div className="id-technology-editorial-card">
              <FloatingLayer
                amplitude={9}
                horizontal={4}
                rotation={7}
                duration={8}
              >
                <Asterisk size={85} strokeWidth={1.15} aria-hidden="true" />
              </FloatingLayer>

              <span>THE BIGGER PICTURE</span>

              <strong>
                Tools enable.
                <br />
                People create.
              </strong>

              <p>
                Technology supports the work. Collaboration gives it direction.
              </p>
            </div>
          </ScrollReveal>
        </div>

        <TechnologyFocus group={selectedGroup} reducedMotion={reducedMotion} />
      </div>

      <div className="id-technology-marquee">
        <VelocityMarquee
          text="BUILD CONNECT COLLABORATE"
          separator="✳"
          speed={45}
          velocityStrength={0.004}
          pauseOnHover
        />
      </div>

      <div className="id-engineering-container">
        <ScrollReveal effect="fade">
          <div className="id-technology-footer">
            <span>BUILT THROUGH LEARNING</span>

            <span>DEVELOPED THROUGH COLLABORATION</span>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
