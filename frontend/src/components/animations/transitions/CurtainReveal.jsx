import { motion } from "motion/react";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import "./Cinematic.css";

export default function CurtainReveal({
  children,
  className = "",
  direction = "split",
  color = "#2563eb",
  duration = 1.2,
  delay = 0,
  once = true,
  trigger = "view",
}) {
  const { allowAdvancedMotion } = useMotionPreferences();

  const split = direction === "split";

  const vertical = direction === "up" || direction === "down";

  const origin =
    direction === "down"
      ? "bottom"
      : direction === "right"
        ? "right"
        : vertical
          ? "top"
          : "left";

  const animationProps =
    trigger === "mount"
      ? {
          initial: "closed",
          animate: "open",
        }
      : {
          initial: "closed",
          whileInView: "open",
          viewport: {
            once,
            amount: 0.15,
          },
        };

  const curtainVariants = {
    closed: {
      scaleX: 1,
      scaleY: 1,
    },

    open: {
      scaleX: vertical ? 1 : 0,
      scaleY: vertical ? 0 : 1,

      transition: {
        duration,
        delay,
        ease: [0.76, 0, 0.24, 1],
      },
    },
  };

  const contentVariants = {
    closed: {
      opacity: 0.65,
      scale: 1.025,
    },

    open: {
      opacity: 1,
      scale: 1,

      transition: {
        duration: duration + 0.2,
        delay,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  };

  if (!allowAdvancedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={`id-curtain-reveal ${className}`}
      {...animationProps}
    >
      <motion.div className="id-curtain-content" variants={contentVariants}>
        {children}
      </motion.div>

      {split ? (
        <>
          <motion.div
            className="
              id-curtain-panel
              id-curtain-left
            "
            variants={curtainVariants}
            style={{
              background: color,
              transformOrigin: "left",
            }}
            aria-hidden="true"
          />

          <motion.div
            className="
              id-curtain-panel
              id-curtain-right
            "
            variants={curtainVariants}
            style={{
              background: color,
              transformOrigin: "right",
            }}
            aria-hidden="true"
          />
        </>
      ) : (
        <motion.div
          className="id-curtain-panel"
          variants={curtainVariants}
          style={{
            background: color,
            transformOrigin: origin,
          }}
          aria-hidden="true"
        />
      )}
    </motion.div>
  );
}
