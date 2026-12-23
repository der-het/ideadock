import { motion } from "motion/react";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import "./Scroll.css";

const masks = {
  up: "inset(100% 0% 0% 0%)",

  down: "inset(0% 0% 100% 0%)",

  left: "inset(0% 0% 0% 100%)",

  right: "inset(0% 100% 0% 0%)",

  center: "inset(50% 50% 50% 50%)",

  circle: "circle(0% at 50% 50%)",
};

export default function ScrollReveal({
  children,
  className = "",
  effect = "mask",
  direction = "up",
  distance = 60,
  duration = 1,
  delay = 0,
  once = true,
  amount = 0.15,
  disabled = false,
}) {
  const { allowAdvancedMotion } = useMotionPreferences();

  const enabled = allowAdvancedMotion && !disabled;

  let hidden = {};
  let visible = {};

  switch (effect) {
    case "fade":
      hidden = {
        opacity: 0,
      };

      visible = {
        opacity: 1,
      };

      break;

    case "scale":
      hidden = {
        opacity: 0,
        scale: 0.88,
      };

      visible = {
        opacity: 1,
        scale: 1,
      };

      break;

    case "blur":
      hidden = {
        opacity: 0,
        filter: "blur(12px)",
        y: 20,
      };

      visible = {
        opacity: 1,
        filter: "blur(0px)",
        y: 0,
      };

      break;

    case "rotate":
      hidden = {
        opacity: 0,
        rotate: -7,
        y: distance,
      };

      visible = {
        opacity: 1,
        rotate: 0,
        y: 0,
      };

      break;

    case "slide": {
      const horizontal = direction === "left" || direction === "right";

      const negative = direction === "right" || direction === "down";

      const offset = negative ? -distance : distance;

      hidden = {
        opacity: 0,

        x: horizontal ? offset : 0,

        y: horizontal ? 0 : offset,
      };

      visible = {
        opacity: 1,
        x: 0,
        y: 0,
      };

      break;
    }

    case "mask":
    default:
      hidden = {
        clipPath: masks[direction] || masks.up,
      };

      visible = {
        clipPath:
          direction === "circle"
            ? "circle(150% at 50% 50%)"
            : "inset(0% 0% 0% 0%)",
      };

      break;
  }

  if (!enabled) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={`id-scroll-reveal ${className}`}
      initial={hidden}
      whileInView={visible}
      viewport={{
        once,
        amount,
      }}
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {children}
    </motion.div>
  );
}
