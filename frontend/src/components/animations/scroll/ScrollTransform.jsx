import { useRef } from "react";

import { motion, useScroll, useTransform, useSpring } from "motion/react";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import "./Scroll.css";

export default function ScrollTransform({
  children,
  className = "",
  from = {},
  to = {},
  smooth = true,
  disabled = false,
  offset = ["start end", "end start"],
}) {
  const containerRef = useRef(null);

  const { allowAdvancedMotion } = useMotionPreferences();

  const enabled = allowAdvancedMotion && !disabled;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset,
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    mass: 0.5,
  });

  const progress = smooth ? smoothProgress : scrollYProgress;

  const x = useTransform(progress, [0, 1], [from.x ?? 0, to.x ?? 0]);

  const y = useTransform(progress, [0, 1], [from.y ?? 0, to.y ?? 0]);

  const scale = useTransform(
    progress,
    [0, 1],
    [from.scale ?? 1, to.scale ?? 1],
  );

  const rotate = useTransform(
    progress,
    [0, 1],
    [from.rotate ?? 0, to.rotate ?? 0],
  );

  const rotateX = useTransform(
    progress,
    [0, 1],
    [from.rotateX ?? 0, to.rotateX ?? 0],
  );

  const rotateY = useTransform(
    progress,
    [0, 1],
    [from.rotateY ?? 0, to.rotateY ?? 0],
  );

  const opacity = useTransform(
    progress,
    [0, 1],
    [from.opacity ?? 1, to.opacity ?? 1],
  );

  return (
    <div ref={containerRef} className={`id-scroll-transform ${className}`}>
      <motion.div
        className="id-scroll-transform-content"
        style={{
          x: enabled ? x : 0,
          y: enabled ? y : 0,

          scale: enabled ? scale : 1,

          rotate: enabled ? rotate : 0,

          rotateX: enabled ? rotateX : 0,

          rotateY: enabled ? rotateY : 0,

          opacity: enabled ? opacity : 1,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
