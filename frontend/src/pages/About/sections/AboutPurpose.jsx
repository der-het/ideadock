import { ArrowDownRight, Compass, Users, Workflow } from "lucide-react";

import KineticHeading from "../../../components/animations/typography/KineticHeading";

import SplitText from "../../../components/animations/typography/SplitText";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import ScrollTransform from "../../../components/animations/scroll/ScrollTransform";

import Parallax from "../../../components/animations/scroll/Parallax";

import SpotlightCard from "../../../components/animations/interaction/SpotlightCard";

import MorphingShape from "../../../components/animations/transitions/MorphingShape";

import AmbientField from "../../../components/animations/transitions/AmbientField";

const PURPOSES = [
  {
    number: "01",
    icon: Compass,
    title: "Make discovery meaningful.",
    description:
      "Help individuals discover opportunities that align with their interests, abilities and professional goals.",
  },
  {
    number: "02",
    icon: Users,
    title: "Bring the right people together.",
    description:
      "Give companies and individuals a structured environment for recruitment and team formation.",
  },
  {
    number: "03",
    icon: Workflow,
    title: "Turn connection into contribution.",
    description:
      "Support collaboration beyond recruitment through shared workspaces, communication and organized responsibilities.",
  },
];

function PurposeCard({ item, index }) {
  const Icon = item.icon;

  return (
    <ScrollReveal
      effect="slide"
      distance={45}
      delay={index * 0.12}
      className="id-about-purpose-card-reveal"
    >
      <SpotlightCard
        className="id-about-purpose-card"
        radius={300}
        color="rgba(37, 99, 235, 0.12)"
      >
        <div className="id-about-purpose-card-top">
          <span>PURPOSE / {item.number}</span>

          <ArrowDownRight size={20} strokeWidth={1.5} aria-hidden="true" />
        </div>

        <div className="id-about-purpose-icon" aria-hidden="true">
          <Icon size={40} strokeWidth={1.4} />
        </div>

        <h3>{item.title}</h3>

        <p>{item.description}</p>
      </SpotlightCard>
    </ScrollReveal>
  );
}

export default function AboutPurpose() {
  return (
    <section
      id="ideadock-about-purpose"
      className="id-about-purpose"
      aria-labelledby="id-about-purpose-title"
    >
      <AmbientField density={14} opacity={0.16} color="#93c5fd" />

      <div className="id-about-narrative-content">
        <div className="id-about-narrative-topline">
          <span>IDEADOCK / OUR PURPOSE</span>

          <span>ABOUT US / 03</span>
        </div>

        <div className="id-about-purpose-layout">
          <div className="id-about-purpose-copy">
            <ScrollReveal effect="fade">
              <span className="id-about-narrative-eyebrow">WHY WE EXIST</span>
            </ScrollReveal>

            <div id="id-about-purpose-title">
              <KineticHeading
                as="h2"
                lines={[
                  "MAKE",
                  "POTENTIAL",
                  {
                    text: "POSSIBLE.",
                    outline: true,
                  },
                ]}
                split="chars"
                lineDelay={0.12}
              />
            </div>

            <ScrollReveal effect="slide" distance={30} delay={0.15}>
              <p className="id-about-purpose-intro">
                IDEADOCK brings opportunity discovery, recruitment and
                collaborative work into one connected platform.
              </p>
            </ScrollReveal>

            <ScrollReveal effect="fade" delay={0.2}>
              <p className="id-about-purpose-description">
                Our objective is to reduce the separation between finding an
                opportunity, connecting with people and contributing toward a
                shared goal.
              </p>
            </ScrollReveal>
          </div>

          <div className="id-about-purpose-artwork" aria-hidden="true">
            <Parallax distance={45}>
              <ScrollTransform
                from={{
                  scale: 0.85,
                  rotate: -12,
                  opacity: 0.65,
                }}
                to={{
                  scale: 1,
                  rotate: 8,
                  opacity: 1,
                }}
              >
                <div className="id-about-purpose-shape">
                  <MorphingShape
                    colorA="#bfdbfe"
                    colorB="#2563eb"
                    colorC="#004ac6"
                    duration={18}
                    layers={3}
                  />
                </div>
              </ScrollTransform>
            </Parallax>

            <div className="id-about-purpose-artwork-label">
              <span>FORM STUDY / 03</span>

              <span>POTENTIAL WITHOUT LIMITS</span>
            </div>

            <span className="id-about-purpose-cross">+</span>
          </div>
        </div>

        <div className="id-about-purpose-grid">
          {PURPOSES.map((item, index) => (
            <PurposeCard key={item.number} item={item} index={index} />
          ))}
        </div>

        <ScrollReveal effect="mask" direction="up" duration={1}>
          <div className="id-about-purpose-statement">
            <span aria-hidden="true">✳</span>

            <p>
              <SplitText
                text="Opportunity should be the beginning of collaboration, not the end of discovery."
                split="words"
                stagger={0.035}
                duration={0.8}
              />
            </p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
