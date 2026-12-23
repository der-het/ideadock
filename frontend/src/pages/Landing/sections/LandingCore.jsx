import { lazy, Suspense } from "react";

import KineticHeading from "../../../components/animations/typography/KineticHeading";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import ScrollTransform from "../../../components/animations/scroll/ScrollTransform";

import AmbientField from "../../../components/animations/transitions/AmbientField";

import SceneFallback from "../../../components/three/scenes/SceneFallback";

import "./LandingStory.css";

const CoreScene = lazy(
  () => import("../../../components/three/scenes/CoreScene"),
);

const CORE_FEATURES = [
  {
    number: "01",
    title: "Discover",
    description: "Find opportunities that match your ambitions.",
  },
  {
    number: "02",
    title: "Connect",
    description: "Bring applicants and companies together.",
  },
  {
    number: "03",
    title: "Collaborate",
    description: "Turn individual skills into collective progress.",
  },
];

export default function LandingCore() {
  return (
    <section
      id="ideadock-core"
      className="id-landing-core"
      aria-labelledby="id-core-heading"
    >
      <AmbientField dark density={22} color="#93c5fd" opacity={0.28} />

      <div className="id-core-story-content">
        <ScrollReveal effect="slide" distance={30} duration={0.8}>
          <div className="id-story-topline">
            <span>IDEADOCK / INTERNAL ARCHITECTURE</span>

            <span>03 / THE SYSTEM</span>
          </div>
        </ScrollReveal>

        <header className="id-core-story-header">
          <div id="id-core-heading">
            <KineticHeading
              as="h2"
              lines={["MORE THAN", "A PLATFORM."]}
              split="words"
              align="left"
              lineDelay={0.16}
            />
          </div>

          <ScrollReveal effect="fade" duration={0.9} delay={0.2}>
            <p className="id-core-story-intro">
              A connected ecosystem designed around people, opportunities and
              meaningful collaboration.
            </p>
          </ScrollReveal>
        </header>

        <ScrollTransform
          from={{
            scale: 0.96,
            opacity: 0.65,
          }}
          to={{
            scale: 1,
            opacity: 1,
          }}
          offset={["start end", "start center"]}
        >
          <div className="id-core-story-stage">
            <Suspense
              fallback={
                <div className="id-core-story-loading">
                  <SceneFallback loading dark label="Loading IDEADOCK Core" />
                </div>
              }
            >
              <CoreScene
                dark
                quality="auto"
                height="clamp(420px, 78svh, 850px)"
              />
            </Suspense>
          </div>
        </ScrollTransform>

        <div className="id-core-story-footer">
          <ScrollReveal effect="mask" direction="up">
            <h3>
              Connected
              <br />
              by design.
            </h3>
          </ScrollReveal>

          <div className="id-core-story-features">
            {CORE_FEATURES.map((feature, index) => (
              <ScrollReveal
                key={feature.number}
                effect="slide"
                distance={25}
                delay={index * 0.1}
                duration={0.7}
              >
                <article className="id-core-story-feature">
                  <span>{feature.number}</span>

                  <div>
                    <h4>{feature.title}</h4>

                    <p>{feature.description}</p>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
