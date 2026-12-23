import AboutIdentity from "./AboutIdentity";
import AboutCollective from "./AboutCollective";

import VelocityMarquee from "../../../components/animations/typography/VelocityMarquee";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import "./AboutOpening.css";

export default function AboutOpening({ homeHref = "/" }) {
  return (
    <div className="id-about-opening">
      <AboutIdentity homeHref={homeHref} />

      <section
        className="id-about-opening-marquee"
        aria-label="Ideas need people"
      >
        <ScrollReveal effect="fade" duration={0.8}>
          <div className="id-about-marquee-topline">
            <span>IDEADOCK / HUMAN FIRST</span>

            <span>CONNECTION IN MOTION</span>
          </div>
        </ScrollReveal>

        <div aria-hidden="true">
          <VelocityMarquee
            text="IDEAS NEED PEOPLE"
            separator="✳"
            speed={48}
            direction="left"
            velocityStrength={0.005}
            pauseOnHover
            className="id-about-opening-marquee-text"
          />
        </div>

        <ScrollReveal effect="fade" duration={0.8}>
          <div className="id-about-marquee-bottomline">
            <span>INDIVIDUAL POTENTIAL</span>

            <span>COLLECTIVE PROGRESS</span>
          </div>
        </ScrollReveal>
      </section>

      <AboutCollective />
    </div>
  );
}
