import { useState } from "react";

import { motion, AnimatePresence, useMotionValueEvent } from "motion/react";

import PinnedSection from "../../../components/animations/scroll/PinnedSection";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import KineticHeading from "../../../components/animations/typography/KineticHeading";

import AmbientField from "../../../components/animations/transitions/AmbientField";

import FloatingLayer from "../../../components/animations/transitions/FloatingLayer";

import TiltCard from "../../../components/animations/interaction/TiltCard";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import { JOURNEY_STAGES } from "./journeyData";

function JourneyArtwork({ stage, animated = true }) {
  const Icon = stage.icon;

  return (
    <div
      className="id-journey-artwork"
      aria-hidden="true"
      style={{
        "--journey-accent": stage.color,
      }}
    >
      <div className="id-journey-artwork-grid" />

      <div className="id-journey-ring id-journey-ring-outer" />

      <div className="id-journey-ring id-journey-ring-inner" />

      <span className="id-journey-artwork-number">{stage.number}</span>

      <FloatingLayer
        amplitude={12}
        horizontal={4}
        rotation={3}
        duration={7}
        disabled={!animated}
        className="id-journey-symbol"
      >
        <TiltCard maxTilt={12} perspective={1300} disabled={!animated}>
          <div className="id-journey-symbol-stack">
            <div className="id-journey-symbol-layer id-journey-symbol-back" />

            <div className="id-journey-symbol-layer id-journey-symbol-middle" />

            <div className="id-journey-symbol-front">
              <Icon size={95} strokeWidth={1.15} />
            </div>
          </div>
        </TiltCard>
      </FloatingLayer>

      <div className="id-journey-keywords">
        {stage.keywords.map((keyword) => (
          <span key={keyword}>{keyword}</span>
        ))}
      </div>
    </div>
  );
}

function JourneyStageCopy({ stage }) {
  return (
    <div className="id-journey-stage-copy">
      <span className="id-journey-stage-number">STAGE {stage.number} / 04</span>

      <h3>{stage.title}</h3>

      <strong>{stage.subtitle}</strong>

      <p>{stage.description}</p>
    </div>
  );
}

function StaticJourney() {
  return (
    <div className="id-journey-static">
      {JOURNEY_STAGES.map((stage) => (
        <article key={stage.id} className="id-journey-static-stage">
          <JourneyStageCopy stage={stage} />

          <JourneyArtwork stage={stage} animated={false} />
        </article>
      ))}
    </div>
  );
}

function JourneyTimeline({ progress, enabled }) {
  const [activeIndex, setActiveIndex] = useState(() => {
    const value = progress.get();

    return Math.min(
      JOURNEY_STAGES.length - 1,
      Math.max(0, Math.floor(value * JOURNEY_STAGES.length)),
    );
  });

  const { reducedMotion } = useMotionPreferences();

  useMotionValueEvent(progress, "change", (value) => {
    const nextIndex = Math.min(
      JOURNEY_STAGES.length - 1,
      Math.max(0, Math.floor(value * JOURNEY_STAGES.length)),
    );

    setActiveIndex(nextIndex);
  });

  if (!enabled || reducedMotion) {
    return <StaticJourney />;
  }

  const stage = JOURNEY_STAGES[activeIndex];

  return (
    <div className="id-journey-pinned-content">
      <AmbientField density={12} opacity={0.2} color="#93c5fd" />

      <div className="id-journey-progress-header">
        <span>YOUR IDEADOCK JOURNEY</span>

        <span>{stage.number} / 04</span>
      </div>

      <div className="id-journey-progress-track" aria-hidden="true">
        <motion.div
          className="id-journey-progress-fill"
          style={{
            scaleX: progress,
          }}
        />
      </div>

      <div className="id-journey-stage-layout">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`copy-${stage.id}`}
            initial={{
              opacity: 0,
              y: 35,
              filter: "blur(6px)",
            }}
            animate={{
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
            }}
            exit={{
              opacity: 0,
              y: -25,
              filter: "blur(4px)",
            }}
            transition={{
              duration: 0.3,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <JourneyStageCopy stage={stage} />
          </motion.div>
        </AnimatePresence>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`art-${stage.id}`}
            initial={{
              opacity: 0,
              scale: 0.9,
              rotate: -5,
            }}
            animate={{
              opacity: 1,
              scale: 1,
              rotate: 0,
            }}
            exit={{
              opacity: 0,
              scale: 1.04,
              rotate: 4,
            }}
            transition={{
              duration: 0.35,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <JourneyArtwork stage={stage} />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="id-journey-stage-indicators" aria-hidden="true">
        {JOURNEY_STAGES.map((item, index) => (
          <div
            key={item.id}
            className={[
              "id-journey-stage-indicator",
              index === activeIndex ? "is-active" : "",
              index < activeIndex ? "is-completed" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <span>{item.number}</span>

            <strong>{item.title}</strong>
          </div>
        ))}
      </div>

      <div className="id-journey-scroll-hint">
        <span />
        CONTINUE SCROLLING
      </div>
    </div>
  );
}

export default function LandingJourney() {
  return (
    <section
      id="ideadock-journey"
      className="id-journey-section"
      aria-labelledby="id-journey-title"
    >
      <div className="id-journey-heading-wrap">
        <div className="id-journey-topline">
          <span>IDEADOCK / THE JOURNEY</span>
          <span>10 / FROM START TO PROGRESS</span>
        </div>

        <div id="id-journey-title">
          <KineticHeading
            as="h2"
            lines={["EVERY JOURNEY", "STARTS WITH YOU."]}
            split="words"
            lineDelay={0.14}
          />
        </div>

        <ScrollReveal effect="fade">
          <p className="id-journey-intro">
            From discovering an opportunity to contributing inside a shared
            workspace, every step has a purpose.
          </p>
        </ScrollReveal>
      </div>

      <div className="id-journey-pinned-wrap">
        <PinnedSection scrollLength={360} top={76}>
          {({ progress, enabled }) => (
            <JourneyTimeline progress={progress} enabled={enabled} />
          )}
        </PinnedSection>
      </div>

      <div className="id-journey-accessible-summary">
        <h3>The four stages of your journey</h3>

        <ol>
          {JOURNEY_STAGES.map((stage) => (
            <li key={stage.id}>
              <strong>{stage.title}</strong> {stage.description}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
