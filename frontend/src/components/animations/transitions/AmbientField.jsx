import { motion } from "motion/react";

import useAnimationActivity from "../../../hooks/animation/useAnimationActivity.js";

import "./Cinematic.css";

function seededValue(index, salt) {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;

  return value - Math.floor(value);
}

export default function AmbientField({
  className = "",
  density = 18,
  color = "#2563eb",
  opacity = 0.3,
  glow = true,
  dark = false,
}) {
  const { rootRef, active } = useAnimationActivity({
    rootMargin: "0px",
    threshold: 0.01,
  });

  const count = Math.max(0, Math.min(40, Math.floor(density)));

  return (
    <div
      ref={rootRef}
      className={["id-ambient-field", dark ? "id-ambient-dark" : "", className]
        .filter(Boolean)
        .join(" ")}
      style={{
        "--id-ambient-color": color,
      }}
      aria-hidden="true"
    >
      {glow && (
        <>
          <motion.div
            className="
              id-ambient-glow
              id-ambient-glow-one
            "
            animate={
              active
                ? {
                    x: [0, 35, -20, 0],
                    y: [0, -25, 15, 0],
                    scale: [1, 1.15, 0.95, 1],
                  }
                : {
                    x: 0,
                    y: 0,
                    scale: 1,
                  }
            }
            transition={{
              duration: active ? 18 : 0,
              repeat: active ? Infinity : 0,
              ease: "easeInOut",
            }}
          />

          <motion.div
            className="
              id-ambient-glow
              id-ambient-glow-two
            "
            animate={
              active
                ? {
                    x: [0, -30, 20, 0],
                    y: [0, 25, -15, 0],
                  }
                : {
                    x: 0,
                    y: 0,
                  }
            }
            transition={{
              duration: active ? 22 : 0,
              repeat: active ? Infinity : 0,
              ease: "easeInOut",
            }}
          />
        </>
      )}

      {Array.from({
        length: count,
      }).map((_, index) => {
        const size = 2 + seededValue(index, 3) * 5;

        const distance = 12 + seededValue(index, 4) * 35;

        const duration = 7 + seededValue(index, 5) * 12;

        return (
          <motion.span
            key={index}
            className="id-ambient-particle"
            style={{
              left: `${seededValue(index, 1) * 100}%`,

              top: `${seededValue(index, 2) * 100}%`,

              width: size,
              height: size,

              background: color,
            }}
            animate={
              active
                ? {
                    y: [0, -distance, 0],

                    x: [0, distance * 0.4, 0],

                    opacity: [opacity * 0.4, opacity, opacity * 0.4],
                  }
                : {
                    x: 0,
                    y: 0,
                    opacity: opacity * 0.5,
                  }
            }
            transition={{
              duration: active ? duration : 0,

              repeat: active ? Infinity : 0,

              delay: active ? seededValue(index, 6) * 3 : 0,

              ease: "easeInOut",
            }}
          />
        );
      })}
    </div>
  );
}
