import { useId } from "react";

import { motion } from "motion/react";

import useAnimationActivity from "../../../hooks/animation/useAnimationActivity.js";

import "./Cinematic.css";

const shapes = [
  "M150 20 C220 10 285 65 275 145 C265 220 205 285 130 270 C55 255 10 205 25 130 C40 60 85 30 150 20 Z",

  "M150 35 C240 5 285 90 250 155 C220 225 245 280 145 265 C65 250 20 210 45 140 C65 75 75 60 150 35 Z",

  "M150 15 C225 40 270 40 280 130 C290 205 215 250 150 280 C75 300 15 220 30 150 C45 80 75 5 150 15 Z",

  "M150 20 C220 10 285 65 275 145 C265 220 205 285 130 270 C55 255 10 205 25 130 C40 60 85 30 150 20 Z",
];

export default function MorphingShape({
  className = "",
  colorA = "#93c5fd",
  colorB = "#2563eb",
  colorC = "#004ac6",
  duration = 14,
  layers = 3,
}) {
  const gradientId = `id-morph-${useId().replace(/:/g, "")}`;

  const { rootRef, active } = useAnimationActivity({
    rootMargin: "0px",
    threshold: 0.05,
  });

  const layerCount = Math.max(0, Math.min(6, Math.floor(layers)));

  return (
    <div
      ref={rootRef}
      className={`id-morphing-shape ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 300 300"
        xmlns="http://www.w3.org/2000/svg"
        focusable="false"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colorA} />

            <stop offset="50%" stopColor={colorB} />

            <stop offset="100%" stopColor={colorC} />
          </linearGradient>
        </defs>

        <motion.path
          d={shapes[0]}
          fill={`url(#${gradientId})`}
          animate={{
            d: active ? shapes : shapes[0],
          }}
          transition={{
            duration: active ? duration : 0,

            repeat: active ? Infinity : 0,

            ease: "easeInOut",
          }}
        />

        {Array.from({
          length: layerCount,
        }).map((_, index) => {
          const scale = 0.83 - index * 0.105;

          return (
            <g
              key={index}
              transform={
                `translate(150 150) ` +
                `scale(${scale}) ` +
                `translate(-150 -150)`
              }
            >
              <motion.path
                d={shapes[0]}
                fill="none"
                stroke="#ffffff"
                strokeOpacity={0.48 - index * 0.055}
                strokeWidth="1.2"
                animate={{
                  d: active ? shapes : shapes[0],
                }}
                transition={{
                  duration: active ? duration : 0,

                  delay: active ? index * 0.45 : 0,

                  repeat: active ? Infinity : 0,

                  ease: "easeInOut",
                }}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
