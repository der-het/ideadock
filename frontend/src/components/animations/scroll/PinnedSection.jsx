import { useRef } from "react";

import { motion, useScroll, useSpring } from "motion/react";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import "./Scroll.css";

export default function PinnedSection({
  children,
  className = "",
  scrollLength = 250,
  top = 0,
  disabled = false,
}) {
  const sectionRef = useRef(null);

  const { allowAdvancedMotion, finePointer } = useMotionPreferences();

  const enabled = allowAdvancedMotion && finePointer && !disabled;

  const { scrollYProgress } = useScroll({
    target: sectionRef,

    offset: ["start start", "end end"],
  });

  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.4,
  });

  const content =
    typeof children === "function"
      ? children({
          progress,
          rawProgress: scrollYProgress,
          enabled,
        })
      : children;

  return (
    <section
      ref={sectionRef}
      className={[
        "id-pinned-section",
        !enabled ? "id-pinned-disabled" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        "--id-pin-height": `${Math.max(100, scrollLength)}svh`,

        "--id-pin-top": `${top}px`,
      }}
    >
      <motion.div className="id-pinned-content">{content}</motion.div>
    </section>
  );
}
