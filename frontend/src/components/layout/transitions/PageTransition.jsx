import { useEffect } from "react";

import { createPortal } from "react-dom";

import { motion } from "motion/react";

import { TRANSITION_SETTINGS } from "./transitionData";

import "./PageTransition.css";

const EASE = TRANSITION_SETTINGS.ease;

function TransitionLayer({ transition, onComplete }) {
  const { id, content } = transition;

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      onComplete(id);
    }, 1500);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [id, onComplete]);

  return (
    <div className="id-page-transition" aria-hidden="true" inert>
      <motion.div
        className="id-page-transition-underlay"
        initial={{
          y: "0%",
        }}
        animate={{
          y: "-101%",
        }}
        transition={{
          duration: 0.8,
          delay: 0.12,
          ease: EASE,
        }}
      />

      <motion.div
        className="id-page-transition-curtain"
        initial={{
          y: "0%",
        }}
        animate={{
          y: "-101%",
        }}
        transition={{
          duration: TRANSITION_SETTINGS.duration,
          delay: 0.04,
          ease: EASE,
        }}
        onAnimationComplete={() => {
          onComplete(id);
        }}
      >
        <div className="id-page-transition-grid" />

        <div className="id-page-transition-orbit orbit-one" />
        <div className="id-page-transition-orbit orbit-two" />
        <div className="id-page-transition-orbit orbit-three" />

        <div className="id-page-transition-header">
          <span>IDEADOCK / EXPERIENCE</span>

          <span>{content.number} — 02</span>
        </div>

        <motion.div
          className="id-page-transition-center"
          initial={{
            opacity: 1,
            scale: 1,
          }}
          animate={{
            opacity: [1, 1, 0],
            scale: [1, 1.02, 0.96],
          }}
          transition={{
            duration: 0.6,
            times: [0, 0.35, 1],
            ease: EASE,
          }}
        >
          <div className="id-page-transition-brand-mask">
            <motion.div
              className="id-page-transition-brand"
              initial={{
                y: 0,
              }}
              animate={{
                y: "-115%",
              }}
              transition={{
                duration: 0.55,
                delay: 0.14,
                ease: EASE,
              }}
            >
              {"IDEADOCK".split("").map((character, index) => (
                <motion.span
                  key={index}
                  initial={{
                    opacity: 1,
                    y: 0,
                  }}
                  animate={{
                    opacity: 0,
                    y: -24,
                  }}
                  transition={{
                    duration: 0.32,
                    delay: 0.08 + index * 0.025,
                    ease: EASE,
                  }}
                >
                  {character}
                </motion.span>
              ))}

              <span className="id-page-transition-period">.</span>
            </motion.div>
          </div>

          <motion.p
            className="id-page-transition-title"
            initial={{
              opacity: 1,
              y: 0,
            }}
            animate={{
              opacity: 0,
              y: -20,
            }}
            transition={{
              duration: 0.4,
              delay: 0.1,
            }}
          >
            {content.title}
          </motion.p>
        </motion.div>

        <div className="id-page-transition-footer">
          <span>{content.label}</span>

          <span>{content.subtitle}</span>
        </div>
      </motion.div>
    </div>
  );
}

export default function PageTransition({
  transition,
  onComplete,
  reducedMotion = false,
}) {
  if (!transition || reducedMotion || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <TransitionLayer
      key={transition.id}
      transition={transition}
      onComplete={onComplete}
    />,
    document.body,
  );
}
