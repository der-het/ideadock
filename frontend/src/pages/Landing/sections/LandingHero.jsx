import { useRef } from "react";

import { Link } from "react-router-dom";

import { motion, useScroll, useTransform } from "motion/react";

import { ArrowDown, ArrowUpRight, Sparkles } from "lucide-react";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import KineticHeading from "../../../components/animations/typography/KineticHeading";

import SplitText from "../../../components/animations/typography/SplitText";

import Magnetic from "../../../components/animations/interaction/Magnetic";

import AmbientField from "../../../components/animations/transitions/AmbientField";

import FloatingLayer from "../../../components/animations/transitions/FloatingLayer";

import MorphingShape from "../../../components/animations/transitions/MorphingShape";

const HERO_LINES = [
  {
    text: "FIND YOUR",
  },
  {
    text: "PEOPLE.",
  },
  {
    text: "BUILD MORE.",
    outline: true,
  },
];

export default function LandingHero({
  primaryHref = "/jobs",
  primaryLabel = "Explore opportunities",
  secondaryHref = "/register",
  secondaryLabel = "Join IDEADOCK",
}) {
  const rootRef = useRef(null);

  const { reducedMotion } = useMotionPreferences();

  const { scrollYProgress } = useScroll({
    target: rootRef,
    offset: ["start start", "end start"],
  });

  const headingY = useTransform(scrollYProgress, [0, 1], [0, 110]);

  const headingOpacity = useTransform(scrollYProgress, [0, 0.65, 1], [1, 1, 0]);

  const shapeY = useTransform(scrollYProgress, [0, 1], [0, -180]);

  function scrollToGallery() {
    document.getElementById("ideadock-visual-gallery")?.scrollIntoView({
      behavior: reducedMotion ? "instant" : "smooth",
      block: "start",
    });
  }

  return (
    <section
      ref={rootRef}
      className="id-landing-hero"
      aria-label="Welcome to IDEADOCK"
    >
      <AmbientField density={16} color="#93c5fd" opacity={0.25} />

      <div className="id-hero-decoration" aria-hidden="true">
        <motion.div
          className="id-hero-sculpture"
          style={{
            y: reducedMotion ? 0 : shapeY,
          }}
        >
          <MorphingShape
            colorA="#dbeafe"
            colorB="#93c5fd"
            colorC="#2563eb"
            duration={18}
            layers={3}
          />
        </motion.div>
      </div>

      <div className="id-hero-inner">
        <motion.div
          className="id-hero-topline"
          initial={{
            opacity: reducedMotion ? 1 : 0,
            y: reducedMotion ? 0 : 12,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: reducedMotion ? 0 : 0.7,
          }}
        >
          <span className="id-opening-eyebrow">
            <span className="id-opening-status-dot" />A PLATFORM FOR POSSIBILITY
          </span>

          <span className="id-hero-edition">
            IDEADOCK / EST. FOR CONNECTION
          </span>
        </motion.div>

        <motion.div
          className="id-hero-title"
          style={{
            y: reducedMotion ? 0 : headingY,
            opacity: reducedMotion ? 1 : headingOpacity,
          }}
        >
          <KineticHeading
            lines={HERO_LINES}
            as="h1"
            align="center"
            split="characters"
            trigger="mount"
            delay={0.1}
            lineDelay={0.15}
          />
        </motion.div>

        <div className="id-hero-bottom">
          <div className="id-hero-introduction">
            <FloatingLayer
              amplitude={5}
              horizontal={0}
              rotation={0}
              duration={5}
              className="id-hero-symbol"
            >
              <Sparkles size={28} strokeWidth={1.5} aria-hidden="true" />
            </FloatingLayer>

            <p>
              <SplitText
                text="Where opportunities meet ambition, and individual potential becomes collective progress."
                split="words"
                trigger="mount"
                delay={0.55}
                stagger={0.025}
                duration={0.7}
                distance={70}
                rotation={0}
                blur={3}
              />
            </p>
          </div>

          <motion.div
            className="id-hero-actions"
            initial={{
              opacity: reducedMotion ? 1 : 0,
              y: reducedMotion ? 0 : 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: reducedMotion ? 0 : 0.7,
              delay: reducedMotion ? 0 : 0.8,
            }}
          >
            <Magnetic strength={0.2} maxDistance={12}>
              <Link
                to={primaryHref}
                className="id-opening-button id-opening-primary"
              >
                {primaryLabel}

                <ArrowUpRight size={19} aria-hidden="true" />
              </Link>
            </Magnetic>

            {secondaryHref && (
              <Magnetic strength={0.18} maxDistance={10}>
                <Link
                  to={secondaryHref}
                  className="id-opening-button id-opening-secondary"
                >
                  {secondaryLabel}

                  <ArrowUpRight size={17} aria-hidden="true" />
                </Link>
              </Magnetic>
            )}
          </motion.div>
        </div>

        <button
          type="button"
          className="id-hero-scroll"
          onClick={scrollToGallery}
          aria-label="Scroll to explore IDEADOCK"
        >
          <span>SCROLL TO EXPLORE</span>

          <motion.span
            animate={reducedMotion ? { y: 0 } : { y: [0, 5, 0] }}
            transition={{
              duration: 1.8,
              repeat: reducedMotion ? 0 : 2,
              ease: "easeInOut",
            }}
          >
            <ArrowDown size={17} aria-hidden="true" />
          </motion.span>
        </button>
      </div>
    </section>
  );
}
