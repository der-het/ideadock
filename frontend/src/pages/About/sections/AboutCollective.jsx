import { lazy, Suspense } from "react";

import { ArrowDownRight, Users, Network, Layers3 } from "lucide-react";

import KineticHeading from "../../../components/animations/typography/KineticHeading";

import SplitText from "../../../components/animations/typography/SplitText";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import ScrollTransform from "../../../components/animations/scroll/ScrollTransform";

import CurtainReveal from "../../../components/animations/transitions/CurtainReveal";

import AmbientField from "../../../components/animations/transitions/AmbientField";

import SpotlightCard from "../../../components/animations/interaction/SpotlightCard";

const SculptureScene = lazy(
  () => import("../../../components/three/scenes/SculptureScene"),
);

const PRINCIPLES = [
  {
    number: "01",
    icon: Users,
    title: "Individual potential.",
    description:
      "Every individual brings a different combination of interests, abilities and perspectives.",
  },
  {
    number: "02",
    icon: Network,
    title: "Meaningful connections.",
    description:
      "Connecting people around relevant opportunities creates a foundation for productive teamwork.",
  },
  {
    number: "03",
    icon: Layers3,
    title: "Collective contribution.",
    description:
      "Shared environments help transform individual efforts into coordinated progress.",
  },
];

function CollectiveFallback() {
  return (
    <div
      className="id-about-collective-fallback"
      role="status"
      aria-label="Loading collective potential sculpture"
    >
      <div className="id-about-collective-rings" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <span>PREPARING SPATIAL EXPERIENCE</span>
    </div>
  );
}

function PrincipleCard({ item, index }) {
  const Icon = item.icon;

  return (
    <ScrollReveal
      effect="slide"
      distance={35}
      delay={index * 0.12}
      className="id-about-principle-reveal"
    >
      <SpotlightCard
        className="id-about-principle-card"
        radius={260}
        color="rgba(147, 197, 253, 0.13)"
      >
        <div className="id-about-principle-top">
          <span>PRINCIPLE / {item.number}</span>

          <ArrowDownRight size={19} strokeWidth={1.5} aria-hidden="true" />
        </div>

        <div className="id-about-principle-icon" aria-hidden="true">
          <Icon size={34} strokeWidth={1.4} />
        </div>

        <h3>{item.title}</h3>

        <p>{item.description}</p>
      </SpotlightCard>
    </ScrollReveal>
  );
}

export default function AboutCollective() {
  return (
    <section
      id="ideadock-about-collective"
      className="id-about-collective"
      aria-labelledby="id-about-collective-title"
    >
      <AmbientField density={20} opacity={0.18} color="#93c5fd" dark />

      <div className="id-about-opening-content">
        <div className="id-about-collective-topline">
          <span>IDEADOCK / COLLECTIVE POTENTIAL</span>

          <span>ABOUT US / 02</span>
        </div>

        <header className="id-about-collective-heading">
          <div>
            <ScrollReveal effect="fade">
              <span className="id-about-collective-eyebrow">
                GREATER THAN THE INDIVIDUAL
              </span>
            </ScrollReveal>

            <div id="id-about-collective-title">
              <KineticHeading
                as="h2"
                lines={[
                  "BETTER",
                  {
                    text: "TOGETHER.",
                    outline: true,
                  },
                ]}
                split="chars"
                lineDelay={0.14}
              />
            </div>
          </div>

          <ScrollReveal effect="slide" distance={30}>
            <p className="id-about-collective-intro">
              Technology becomes more meaningful when it helps people discover
              opportunities, connect with others and contribute toward shared
              goals.
            </p>
          </ScrollReveal>
        </header>

        <CurtainReveal direction="split" color="#2563eb" duration={1.25}>
          <ScrollTransform
            from={{
              scale: 0.96,
              opacity: 0.7,
            }}
            to={{
              scale: 1,
              opacity: 1,
            }}
            offset={["start end", "start center"]}
          >
            <div className="id-about-collective-stage">
              <div className="id-about-collective-stage-top">
                <span>FIG. 02 / HUMAN CONNECTION</span>

                <span>INTERACTIVE SPATIAL STUDY</span>
              </div>

              <Suspense fallback={<CollectiveFallback />}>
                <SculptureScene
                  variant="connection"
                  dark
                  quality="auto"
                  height="clamp(380px, 72svh, 800px)"
                  scale={1}
                  interactive
                  scrollDriven
                  autoRotate
                  showCaption={false}
                />
              </Suspense>

              <div className="id-about-collective-stage-bottom">
                <div>
                  <span>FORM STUDY / 02</span>

                  <strong>Connected by possibility.</strong>
                </div>

                <span className="id-about-collective-stage-hint">
                  EXPLORE WITH POINTER OR TOUCH
                </span>
              </div>
            </div>
          </ScrollTransform>
        </CurtainReveal>

        <div className="id-about-principle-grid">
          {PRINCIPLES.map((item, index) => (
            <PrincipleCard key={item.number} item={item} index={index} />
          ))}
        </div>

        <ScrollReveal effect="mask" direction="up" duration={1}>
          <div className="id-about-collective-statement">
            <span aria-hidden="true">✳</span>

            <p>
              <SplitText
                text="Different people. Shared direction. Greater possibilities."
                split="words"
                stagger={0.055}
                duration={0.85}
              />
            </p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
