import HorizontalScroll from "../../../components/animations/scroll/HorizontalScroll";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import SplitText from "../../../components/animations/typography/SplitText";

import TiltCard from "../../../components/animations/interaction/TiltCard";

import SpotlightCard from "../../../components/animations/interaction/SpotlightCard";

import FloatingLayer from "../../../components/animations/transitions/FloatingLayer";

import { JOURNEY_GALLERY } from "./journeyData";

function JourneyGalleryCard({ item }) {
  const Icon = item.icon;

  return (
    <article
      className={[
        "id-journey-gallery-card",
        `id-journey-gallery-${item.theme}`,
      ].join(" ")}
    >
      <SpotlightCard
        className="id-journey-gallery-surface"
        radius={350}
        color="rgba(147,197,253,0.25)"
      >
        <div className="id-journey-gallery-content">
          <div className="id-journey-gallery-top">
            <span>IDEADOCK / FEATURE STUDY</span>

            <span>{item.number} / 05</span>
          </div>

          <div className="id-journey-gallery-art" aria-hidden="true">
            <div className="id-journey-gallery-word">
              {item.words[0]}

              <br />

              {item.words[1]}
            </div>

            <FloatingLayer
              className="id-journey-gallery-symbol"
              amplitude={12}
              horizontal={5}
              rotation={3}
              duration={6.5}
            >
              <TiltCard maxTilt={14} perspective={1200}>
                <div className="id-journey-gallery-icon">
                  <Icon size={85} strokeWidth={1.2} />
                </div>
              </TiltCard>
            </FloatingLayer>
          </div>

          <div className="id-journey-gallery-footer">
            <h3>{item.title}</h3>

            <p>{item.description}</p>
          </div>
        </div>
      </SpotlightCard>
    </article>
  );
}

export default function LandingHorizontal() {
  return (
    <section
      id="ideadock-explore"
      className="id-journey-horizontal"
      aria-labelledby="id-horizontal-title"
    >
      <div className="id-journey-heading-wrap">
        <div className="id-journey-topline">
          <span>IDEADOCK / POSSIBILITIES</span>

          <span>11 / EXPLORE THE SYSTEM</span>
        </div>

        <header className="id-journey-horizontal-heading">
          <span className="id-journey-eyebrow">
            MANY FEATURES. ONE DIRECTION.
          </span>

          <h2 id="id-horizontal-title">
            <SplitText text="Built to move" />

            <br />

            <span>
              <SplitText text="you forward." delay={0.12} />
            </span>
          </h2>

          <ScrollReveal effect="fade">
            <p>
              Explore the connected systems that support your IDEADOCK journey.
            </p>
          </ScrollReveal>
        </header>
      </div>

      <HorizontalScroll
        speed={1.15}
        top={76}
        className="id-journey-horizontal-track"
      >
        {JOURNEY_GALLERY.map((item) => (
          <JourneyGalleryCard key={item.number} item={item} />
        ))}
      </HorizontalScroll>

      <div className="id-journey-horizontal-note">
        <span>01 — 05</span>

        <span>Scroll to explore. Swipe on touch devices.</span>
      </div>
    </section>
  );
}
