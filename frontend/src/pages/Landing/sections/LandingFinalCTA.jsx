import { Link } from "react-router-dom";

import { ArrowUpRight, ArrowRight, Layers3 } from "lucide-react";

import KineticHeading from "../../../components/animations/typography/KineticHeading";

import VelocityMarquee from "../../../components/animations/typography/VelocityMarquee";

import Magnetic from "../../../components/animations/interaction/Magnetic";

import Elastic from "../../../components/animations/interaction/Elastic";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import CurtainReveal from "../../../components/animations/transitions/CurtainReveal";

import MorphingShape from "../../../components/animations/transitions/MorphingShape";

import AmbientField from "../../../components/animations/transitions/AmbientField";

import FloatingLayer from "../../../components/animations/transitions/FloatingLayer";

import LivingGlass from "../../../components/animations/transitions/LivingGlass";

export default function LandingFinalCTA({
  primaryHref = "/register",
  primaryLabel = "Find your people",
  secondaryHref = "/jobs",
  secondaryLabel = "Explore opportunities",
  aboutHref = "/about",
}) {
  return (
    <section
      id="ideadock-get-started"
      className="id-closing-final"
      aria-labelledby="id-final-cta-title"
    >
      <CurtainReveal direction="split" color="#93c5fd" duration={1.1}>
        <div className="id-final-surface">
          <AmbientField density={24} opacity={0.3} color="#ffffff" dark />

          <div className="id-final-shape-wrap" aria-hidden="true">
            <MorphingShape
              colorA="#ffffff"
              colorB="#93c5fd"
              colorC="#60a5fa"
              duration={18}
              layers={5}
            />
          </div>

          <div className="id-final-content">
            <div className="id-closing-topline">
              <span>IDEADOCK / WHAT COMES NEXT</span>
              <span>15 / YOUR MOVE</span>
            </div>

            <div className="id-final-main">
              <div className="id-final-copy">
                <span className="id-final-eyebrow">
                  THE NEXT POSSIBILITY IS YOURS
                </span>

                <div id="id-final-cta-title">
                  <KineticHeading
                    as="h2"
                    lines={[
                      "FIND YOUR",
                      "PEOPLE.",
                      {
                        text: "BUILD MORE.",
                        outline: true,
                      },
                    ]}
                    split="words"
                    lineDelay={0.15}
                  />
                </div>

                <ScrollReveal effect="slide" distance={25}>
                  <p className="id-final-description">
                    Find opportunities. Connect with people. Turn individual
                    potential into shared progress. Your next direction starts
                    here.
                  </p>
                </ScrollReveal>

                <div className="id-final-actions">
                  {primaryHref && (
                    <Magnetic strength={0.24} maxDistance={18}>
                      <Elastic hoverScale={1.035} pressScale={0.96} lift={2}>
                        <Link to={primaryHref} className="id-final-primary">
                          {primaryLabel}

                          <ArrowUpRight size={22} />
                        </Link>
                      </Elastic>
                    </Magnetic>
                  )}

                  {secondaryHref && (
                    <Magnetic strength={0.2} maxDistance={12}>
                      <Link to={secondaryHref} className="id-final-secondary">
                        {secondaryLabel}

                        <ArrowRight size={19} />
                      </Link>
                    </Magnetic>
                  )}
                </div>
              </div>

              <div className="id-final-artwork" aria-hidden="true">
                <FloatingLayer
                  amplitude={16}
                  horizontal={6}
                  rotation={4}
                  duration={8}
                >
                  <LivingGlass
                    dark
                    radius={35}
                    blur={20}
                    className="id-final-symbol"
                  >
                    <Layers3 size={110} strokeWidth={1} />

                    <strong>IDEADOCK</strong>

                    <small>BEYOND THE INTERFACE</small>
                  </LivingGlass>
                </FloatingLayer>
              </div>
            </div>

            {aboutHref && (
              <div className="id-final-bottom">
                <div>
                  <span>BEHIND THE EXPERIENCE</span>

                  <p>Every platform begins with people and a purpose.</p>
                </div>

                <Magnetic strength={0.2} maxDistance={12}>
                  <Link to={aboutHref} className="id-final-about-link">
                    Our story
                    <ArrowUpRight size={21} />
                  </Link>
                </Magnetic>
              </div>
            )}
          </div>
        </div>
      </CurtainReveal>

      <div className="id-final-marquee">
        <VelocityMarquee
          text="IDEAS NEED PEOPLE"
          separator="✳"
          speed={42}
          velocityStrength={0.004}
          pauseOnHover
        />
      </div>
    </section>
  );
}
