import { useRef } from "react";

import { motion, useScroll, useTransform, useSpring } from "motion/react";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import "./Scroll.css";

export default function Parallax({
  children,
  className = "",
  distance = 100,
  direction = "vertical",
  reverse = false,
  smooth = true,
  disabled = false,
}) {
  const containerRef = useRef(null);

  const { allowAdvancedMotion } = useMotionPreferences();

  const enabled = allowAdvancedMotion && !disabled;

  const { scrollYProgress } = useScroll({
    target: containerRef,

    offset: ["start end", "end start"],
  });

  const amount = reverse ? -distance : distance;

  const movement = useTransform(scrollYProgress, [0, 1], [-amount, amount]);

  const smoothMovement = useSpring(movement, {
    stiffness: 100,
    damping: 30,
    mass: 0.5,
  });

  const transform = smooth ? smoothMovement : movement;

  return (
    <div ref={containerRef} className={`id-parallax ${className}`}>
      <motion.div
        className="id-parallax-content"
        style={{
          x: enabled && direction === "horizontal" ? transform : 0,

          y: enabled && direction !== "horizontal" ? transform : 0,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
