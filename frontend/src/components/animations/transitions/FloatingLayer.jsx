import { motion } from "motion/react";

import useAnimationActivity from "../../../hooks/animation/useAnimationActivity.js";

import "./Cinematic.css";

export default function FloatingLayer({
  children,
  className = "",
  amplitude = 14,
  horizontal = 5,
  rotation = 2,
  duration = 6,
  delay = 0,
  disabled = false,
}) {
  const { rootRef, active } = useAnimationActivity({
    enabled: !disabled,
    rootMargin: "0px",
    threshold: 0.05,
  });

  return (
    <div ref={rootRef} className={`id-floating-layer ${className}`}>
      <motion.div
        className="id-floating-content"
        animate={
          active
            ? {
                y: [0, -amplitude, 0, amplitude * 0.4, 0],

                x: [0, horizontal, 0, -horizontal, 0],

                rotate: [0, rotation, 0, -rotation, 0],
              }
            : {
                x: 0,
                y: 0,
                rotate: 0,
              }
        }
        transition={{
          duration: active ? Math.max(1, duration) : 0,

          delay: active ? delay : 0,

          repeat: active ? Infinity : 0,

          ease: "easeInOut",
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
