import { useEffect } from "react";

import {
  motion,
  useMotionValue,
  useMotionTemplate,
  useSpring,
} from "motion/react";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences.js";

import { usePageVisibility } from "../../../hooks/animation/useAnimationActivity.js";

import usePointerFrame from "../../../hooks/animation/usePointerFrame.js";

import "./Interaction.css";

export default function SpotlightCard({
  children,
  className = "",
  radius = 280,
  color = "rgba(37, 99, 235, 0.16)",
  disabled = false,
  as = "div",

  onPointerMove,
  onPointerLeave,
  onPointerCancel,

  ...props
}) {
  const Tag = as;

  const { allowPointerEffects } = useMotionPreferences();

  const pageVisible = usePageVisibility();

  const enabled = allowPointerEffects && pageVisible && !disabled;

  const mouseX = useMotionValue(0);

  const mouseY = useMotionValue(0);

  const opacity = useMotionValue(0);

  const smoothX = useSpring(mouseX, {
    stiffness: 350,
    damping: 35,
  });

  const smoothY = useSpring(mouseY, {
    stiffness: 350,
    damping: 35,
  });

  const smoothOpacity = useSpring(opacity, {
    stiffness: 180,
    damping: 24,
  });

  const background = useMotionTemplate`
    radial-gradient(
      ${radius}px circle at
      ${smoothX}px ${smoothY}px,
      ${color},
      transparent 75%
    )
  `;

  /* =====================================================
     FRAME-BASED SPOTLIGHT POSITION
  ===================================================== */

  function updateSpotlight({ localX, localY }) {
    mouseX.set(localX);

    mouseY.set(localY);

    opacity.set(1);
  }

  function resetSpotlight() {
    opacity.set(0);
  }

  const { handlePointerMove, reset } = usePointerFrame({
    enabled,

    onMove: updateSpotlight,

    onReset: resetSpotlight,
  });

  /* =====================================================
     INACTIVE SPRING CLEANUP
  ===================================================== */

  useEffect(() => {
    if (!enabled) {
      mouseX.jump(0);

      mouseY.jump(0);

      opacity.jump(0);

      smoothX.jump(0);

      smoothY.jump(0);

      smoothOpacity.jump(0);
    }
  }, [enabled, mouseX, mouseY, opacity, smoothX, smoothY, smoothOpacity]);

  /* =====================================================
     PRESERVE CONSUMER EVENT HANDLERS
  ===================================================== */

  function handleMove(event) {
    onPointerMove?.(event);

    if (enabled) {
      handlePointerMove(event);
    }
  }

  function handleLeave(event) {
    reset();

    onPointerLeave?.(event);
  }

  function handleCancel(event) {
    reset();

    onPointerCancel?.(event);
  }

  return (
    <Tag
      {...props}
      className={`id-spotlight-card ${className}`}
      onPointerMove={enabled || onPointerMove ? handleMove : undefined}
      onPointerLeave={handleLeave}
      onPointerCancel={handleCancel}
    >
      {enabled && (
        <motion.div
          className="id-spotlight-light"
          style={{
            background,

            opacity: smoothOpacity,
          }}
          aria-hidden="true"
        />
      )}

      <div className="id-spotlight-content">{children}</div>
    </Tag>
  );
}
