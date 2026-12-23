import { useRef } from "react";

import { Link } from "react-router-dom";

import { motion, useScroll, useTransform } from "motion/react";

import {
  ArrowUpRight,
  ArrowLeft,
  ArrowUp,
  Asterisk,
  Users,
  Sparkles,
} from "lucide-react";

import KineticHeading from "../../../components/animations/typography/KineticHeading";

import SplitText from "../../../components/animations/typography/SplitText";

import VelocityMarquee from "../../../components/animations/typography/VelocityMarquee";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import Magnetic from "../../../components/animations/interaction/Magnetic";

import Elastic from "../../../components/animations/interaction/Elastic";

import CurtainReveal from "../../../components/animations/transitions/CurtainReveal";

import MorphingShape from "../../../components/animations/transitions/MorphingShape";

import AmbientField from "../../../components/animations/transitions/AmbientField";

import FloatingLayer from "../../../components/animations/transitions/FloatingLayer";

import LivingGlass from "../../../components/animations/transitions/LivingGlass";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

function ClosingArtwork({ progress, reducedMotion }) {
  const rotation = useTransform(progress, [0, 1], [-15, 25]);

  const position = useTransform(progress, [0, 1], [35, -35]);

  return (
    <div className="id-about-final-artwork" aria-hidden="true">
      <motion.div
        className="id-about-final-morph-position"
        style={{
          rotate: reducedMotion ? 0 : rotation,
          y: reducedMotion ? 0 : position,
        }}
      >
        <MorphingShape
          className="id-about-final-morph"
          colorA="#ffffff"
          colorB="#93c5fd"
          colorC="#60a5fa"
          duration={18}
          layers={5}
        />
      </motion.div>

      <div className="id-about-final-orbit id-about-final-orbit-one" />

      <div className="id-about-final-orbit id-about-final-orbit-two" />

      <div className="id-about-final-orbit id-about-final-orbit-three" />

      <FloatingLayer
        amplitude={12}
        horizontal={6}
        rotation={4}
        duration={8}
        className="id-about-final-symbol-position"
      >
        <LivingGlass
          radius={35}
          blur={20}
          className="id-about-final-symbol-glass"
        >
          <Asterisk size={110} strokeWidth={1.1} />
        </LivingGlass>
      </FloatingLayer>

      <FloatingLayer
        amplitude={8}
        horizontal={4}
        rotation={2}
        duration={6}
        delay={0.4}
        className="id-about-final-people-position"
      >
        <LivingGlass
          radius={18}
          blur={14}
          className="id-about-final-small-glass"
        >
          <Users size={35} strokeWidth={1.4} />
        </LivingGlass>
      </FloatingLayer>

      <FloatingLayer
        amplitude={7}
        horizontal={4}
        rotation={3}
        duration={7}
        delay={0.7}
        className="id-about-final-sparkle-position"
      >
        <LivingGlass
          radius={18}
          blur={14}
          className="id-about-final-small-glass"
        >
          <Sparkles size={32} strokeWidth={1.4} />
        </LivingGlass>
      </FloatingLayer>
    </div>
  );
}

export default function AboutFinalCTA({
  primaryHref = "/register",
  primaryLabel = "Join IDEADOCK",
  secondaryHref = "/jobs",
  secondaryLabel = "Explore opportunities",
  homeHref = "/",
}) {
  const sectionRef = useRef(null);

  const { reducedMotion } = useMotionPreferences();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  function returnToTop() {
    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? "instant" : "smooth",
    });
  }

  return (
    <section
      ref={sectionRef}
      id="ideadock-about-closing"
      className="id-about-final"
      aria-labelledby="id-about-final-title"
    >
      <CurtainReveal direction="split" color="#93c5fd" duration={1.15}>
        <div className="id-about-final-surface">
          <AmbientField dark density={20} color="#ffffff" opacity={0.17} />

          <div className="id-about-closing-container">
            <ScrollReveal effect="fade">
              <div className="id-about-closing-topline">
                <span>IDEADOCK / THE BEGINNING</span>

                <span>ABOUT US / 12</span>
              </div>
            </ScrollReveal>

            <div className="id-about-final-layout">
              <div className="id-about-final-content">
                <div className="id-about-closing-eyebrow">
                  <span />
                  LET'S BUILD SOMETHING TOGETHER
                </div>

                <div id="id-about-final-title">
                  <KineticHeading
                    as="h2"
                    lines={[
                      "GOOD IDEAS.",
                      {
                        text: "GREAT PEOPLE.",
                        outline: true,
                      },
                      "BETTER TOGETHER.",
                    ]}
                    split="chars"
                    lineDelay={0.16}
                  />
                </div>

                <p className="id-about-final-description">
                  <SplitText
                    text="Every meaningful project begins with people who believe something better is possible. Find your opportunities, make connections and become part of something more."
                    split="words"
                    stagger={0.025}
                  />
                </p>

                <ScrollReveal effect="slide" distance={25} delay={0.15}>
                  <div className="id-about-final-actions">
                    {primaryHref && (
                      <Magnetic strength={0.22} maxDistance={15}>
                        <Elastic hoverScale={1.035} pressScale={0.96}>
                          <Link
                            to={primaryHref}
                            className="id-about-final-primary"
                          >
                            <span>{primaryLabel}</span>

                            <ArrowUpRight size={21} aria-hidden="true" />
                          </Link>
                        </Elastic>
                      </Magnetic>
                    )}

                    {secondaryHref && (
                      <Magnetic strength={0.18} maxDistance={12}>
                        <Elastic hoverScale={1.025} pressScale={0.97}>
                          <Link
                            to={secondaryHref}
                            className="id-about-final-secondary"
                          >
                            <span>{secondaryLabel}</span>

                            <ArrowUpRight size={19} aria-hidden="true" />
                          </Link>
                        </Elastic>
                      </Magnetic>
                    )}
                  </div>
                </ScrollReveal>
              </div>

              <ScrollReveal
                effect="scale"
                duration={1}
                className="id-about-final-artwork-wrapper"
              >
                <ClosingArtwork
                  progress={scrollYProgress}
                  reducedMotion={reducedMotion}
                />
              </ScrollReveal>
            </div>

            <ScrollReveal effect="fade">
              <div className="id-about-final-signature">
                <Asterisk size={32} strokeWidth={1.5} aria-hidden="true" />

                <div>
                  <strong>IDEADOCK</strong>

                  <span>Ideas need people.</span>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </CurtainReveal>

      <div className="id-about-final-marquee">
        <VelocityMarquee
          text="IDEAS NEED PEOPLE"
          separator="✳"
          speed={50}
          velocityStrength={0.004}
          pauseOnHover
        />
      </div>

      <div className="id-about-final-navigation">
        <div className="id-about-closing-container">
          <div className="id-about-final-navigation-inner">
            {homeHref && (
              <Magnetic strength={0.15} maxDistance={10}>
                <Link to={homeHref} className="id-about-final-navigation-link">
                  <ArrowLeft size={18} aria-hidden="true" />

                  <span>Back to home</span>
                </Link>
              </Magnetic>
            )}

            <span className="id-about-final-navigation-caption">
              THE END OF THIS STORY. THE BEGINNING OF YOURS.
            </span>

            <Magnetic strength={0.15} maxDistance={10}>
              <button
                type="button"
                className="id-about-final-navigation-link"
                onClick={returnToTop}
              >
                <span>Back to top</span>

                <ArrowUp size={18} aria-hidden="true" />
              </button>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
