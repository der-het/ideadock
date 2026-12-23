import { motion } from "motion/react";

import SplitText from "./SplitText";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import "./Typography.css";

export default function KineticHeading({
  lines = [],
  as: Tag = "h1",
  className = "",
  align = "left",
  delay = 0,
  lineDelay = 0.14,
  split = "words",
  trigger = "view",
}) {
  const { reducedMotion, allowPointerEffects } = useMotionPreferences();

  const normalizedLines = lines.map((line) =>
    typeof line === "string" ? { text: line } : line,
  );

  return (
    <Tag
      className={`id-kinetic-heading ${className}`}
      style={{ textAlign: align }}
      aria-label={normalizedLines.map((line) => line.text).join(" ")}
    >
      {normalizedLines.map((line, index) => (
        <motion.span
          key={index}
          className={[
            "id-kinetic-line",
            line.className || "",
            line.outline ? "id-kinetic-outline" : "",
            line.gradient ? "id-gradient-text" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          aria-hidden="true"
          whileHover={
            allowPointerEffects
              ? {
                  x: index % 2 === 0 ? 5 : -5,
                }
              : undefined
          }
          transition={{
            type: "spring",
            stiffness: 180,
            damping: 18,
          }}
        >
          {reducedMotion ? (
            line.text
          ) : (
            <SplitText
              text={line.text}
              split={split}
              delay={delay + index * lineDelay}
              stagger={0.035}
              duration={0.9}
              rotation={5}
              distance={115}
              blur={5}
              trigger={trigger}
            />
          )}
        </motion.span>
      ))}
    </Tag>
  );
}
