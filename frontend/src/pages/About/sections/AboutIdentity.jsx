import { useRef } from "react";

import { Link } from "react-router-dom";

import { motion, useScroll, useTransform } from "motion/react";

import { ArrowDown, ArrowUpRight, Asterisk } from "lucide-react";

import KineticHeading from "../../../components/animations/typography/KineticHeading";

import SplitText from "../../../components/animations/typography/SplitText";

import ScrollReveal from "../../../components/animations/scroll/ScrollReveal";

import Magnetic from "../../../components/animations/interaction/Magnetic";

import MorphingShape from "../../../components/animations/transitions/MorphingShape";

import AmbientField from "../../../components/animations/transitions/AmbientField";

import FloatingLayer from "../../../components/animations/transitions/FloatingLayer";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

export default function AboutIdentity({ homeHref = "/" }) {
  const sectionRef = useRef(null);

  const { reducedMotion } = useMotionPreferences();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const headingY = useTransform(scrollYProgress, [0, 1], [0, 130]);

  const headingOpacity = useTransform(scrollYProgress, [0, 0.65, 1], [1, 1, 0]);

  const artworkY = useTransform(scrollYProgress, [0, 1], [0, -160]);

  const artworkRotate = useTransform(scrollYProgress, [0, 1], [0, 35]);

  function scrollToCollective() {
    const target = document.getElementById("ideadock-about-collective");

    target?.scrollIntoView({
      behavior: reducedMotion ? "instant" : "smooth",
      block: "start",
    });
  }

  return (
    <section
      ref={sectionRef}
      id="ideadock-about-identity"
      className="id-about-identity"
      aria-labelledby="id-about-identity-title"
    >
      <AmbientField density={22} color="#93c5fd" opacity={0.22} />

      <div className="id-about-identity-grid" aria-hidden="true" />

      <div className="id-about-identity-artwork" aria-hidden="true">
        <motion.div
          className="id-about-identity-shape"
          style={
            reducedMotion
              ? undefined
              : {
                  y: artworkY,
                  rotate: artworkRotate,
                }
          }
        >
          <MorphingShape
            colorA="#dbeafe"
            colorB="#60a5fa"
            colorC="#004ac6"
            duration={18}
            layers={3}
          />
        </motion.div>

        <div className="id-about-identity-orbit id-about-identity-orbit-one" />

        <div className="id-about-identity-orbit id-about-identity-orbit-two" />
      </div>

      <div className="id-about-opening-content">
        <ScrollReveal effect="fade" duration={0.8}>
          <div className="id-about-identity-topline">
            <span>IDEADOCK® / OUR STORY</span>

            <span>PEOPLE. PURPOSE. POTENTIAL.</span>
          </div>
        </ScrollReveal>

        <motion.div
          className="id-about-identity-main"
          style={
            reducedMotion
              ? undefined
              : {
                  y: headingY,
                  opacity: headingOpacity,
                }
          }
        >
          <div className="id-about-identity-kicker">
            <span className="id-about-opening-dot" />

            <span>BEYOND THE INTERFACE</span>
          </div>

          <div id="id-about-identity-title">
            <KineticHeading
              as="h1"
              lines={[
                "IDEAS",
                {
                  text: "NEED",
                  outline: true,
                },
                "PEOPLE.",
              ]}
              split="chars"
              align="left"
              trigger="mount"
              lineDelay={0.16}
            />
          </div>

          <div className="id-about-identity-intro">
            <p>
              <SplitText
                text="A platform built around the belief that meaningful opportunities begin with people, and meaningful progress begins with collaboration."
                split="words"
                trigger="mount"
                delay={0.5}
                stagger={0.025}
                duration={0.75}
              />
            </p>
          </div>
        </motion.div>

        <div className="id-about-identity-floating" aria-hidden="true">
          <FloatingLayer
            amplitude={12}
            horizontal={5}
            rotation={8}
            duration={7}
          >
            <Asterisk size={90} strokeWidth={1.3} />
          </FloatingLayer>
        </div>

        <ScrollReveal effect="slide" distance={25} delay={0.3}>
          <div className="id-about-identity-bottom">
            <div className="id-about-identity-index">
              <strong>01</strong>

              <span>
                THE HUMAN SIDE
                <br />
                OF TECHNOLOGY
              </span>
            </div>

            <Magnetic strength={0.22} maxDistance={16}>
              <button
                type="button"
                className="id-about-identity-scroll"
                onClick={scrollToCollective}
                aria-label="Continue to collective potential"
              >
                <ArrowDown size={24} strokeWidth={1.7} />
              </button>
            </Magnetic>

            <Magnetic strength={0.18} maxDistance={12}>
              <Link to={homeHref} className="id-about-opening-link">
                Explore IDEADOCK
                <ArrowUpRight size={19} aria-hidden="true" />
              </Link>
            </Magnetic>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
