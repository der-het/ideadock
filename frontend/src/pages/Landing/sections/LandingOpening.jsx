import LandingHero from "./LandingHero";
import LandingGallery from "./LandingGallery";

import VelocityMarquee from "../../../components/animations/typography/VelocityMarquee";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import "./LandingOpening.css";

export default function LandingOpening({
  primaryHref = "/jobs",
  primaryLabel = "Explore opportunities",
  secondaryHref = "/register",
  secondaryLabel = "Join IDEADOCK",
  collaborationHref = "/register",
}) {
  return (
    <div className="id-landing-opening">
      <LandingHero
        primaryHref={primaryHref}
        primaryLabel={primaryLabel}
        secondaryHref={secondaryHref}
        secondaryLabel={secondaryLabel}
      />

      <LandingGallery jobsHref="/jobs" collaborationHref={collaborationHref} />

      <section
        className="id-opening-marquee-section"
        aria-label="Ideas need people"
      >
        <ScrollReveal effect="slide" distance={25} duration={0.8}>
          <div className="id-opening-marquee-top">
            <span className="id-opening-eyebrow">CONNECTED BY PURPOSE</span>

            <span>01 / A SHARED DIRECTION</span>
          </div>
        </ScrollReveal>

        <VelocityMarquee
          text="IDEAS NEED PEOPLE"
          separator="✳"
          speed={55}
          direction="left"
          velocityStrength={0.005}
          pauseOnHover
          className="id-opening-marquee"
        />

        <ScrollReveal effect="fade" duration={0.8}>
          <div className="id-opening-marquee-bottom">
            <span>
              Opportunities become meaningful when people come together.
            </span>

            <span>IDEADOCK — BEYOND THE INTERFACE</span>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
