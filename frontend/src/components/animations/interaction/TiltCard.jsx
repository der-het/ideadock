import { useEffect } from "react";

import {
  motion,
  useMotionValue,
  useSpring,
  useMotionTemplate,
} from "motion/react";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences.js";

import { usePageVisibility } from "../../../hooks/animation/useAnimationActivity.js";

import usePointerFrame from "../../../hooks/animation/usePointerFrame.js";

import "./Interaction.css";

const SPRING_CONFIG = {
  stiffness: 180,
  damping: 22,
  mass: 0.8,
};

function clampUnit(value) {
  return Math.max(0, Math.min(1, value));
}

export default function TiltCard({
  children,
  className = "",
  maxTilt = 12,
  perspective = 1100,
  hoverScale = 1.025,
  glare = true,
  glareOpacity = 0.22,
  disabled = false,
}) {
  const { allowPointerEffects } = useMotionPreferences();

  const pageVisible = usePageVisibility();

  const enabled = allowPointerEffects && pageVisible && !disabled;

  const rotateX = useMotionValue(0);

  const rotateY = useMotionValue(0);

  const scale = useMotionValue(1);

  const lightX = useMotionValue(50);

  const lightY = useMotionValue(50);

  const lightOpacity = useMotionValue(0);

  const smoothX = useSpring(rotateX, SPRING_CONFIG);

  const smoothY = useSpring(rotateY, SPRING_CONFIG);

  const smoothScale = useSpring(scale, SPRING_CONFIG);

  const smoothLightOpacity = useSpring(lightOpacity, SPRING_CONFIG);

  const glareBackground = useMotionTemplate`
    radial-gradient(
      circle at ${lightX}% ${lightY}%,
      rgba(255,255,255,0.9),
      transparent 65%
    )
  `;

  /* =====================================================
     RESET CARD
  ===================================================== */

  function resetCard() {
    rotateX.set(0);

    rotateY.set(0);

    scale.set(1);

    lightOpacity.set(0);
  }

  /* =====================================================
     FRAME-BASED POINTER TRANSFORM
  ===================================================== */

  function updateCard({ normalizedX, normalizedY }) {
    const x = clampUnit(normalizedX);

    const y = clampUnit(normalizedY);

    rotateX.set((0.5 - y) * maxTilt * 2);

    rotateY.set((x - 0.5) * maxTilt * 2);

    scale.set(hoverScale);

    if (glare) {
      lightX.set(x * 100);

      lightY.set(y * 100);

      lightOpacity.set(glareOpacity);
    }
  }

  const { handlePointerMove, reset } = usePointerFrame({
    enabled,

    onMove: updateCard,

    onReset: resetCard,
  });

  /* =====================================================
     IMMEDIATE INACTIVE RESET
  ===================================================== */

  useEffect(() => {
    if (!enabled) {
      rotateX.jump(0);

      rotateY.jump(0);

      scale.jump(1);

      lightX.jump(50);

      lightY.jump(50);

      lightOpacity.jump(0);

      smoothX.jump(0);

      smoothY.jump(0);

      smoothScale.jump(1);

      smoothLightOpacity.jump(0);
    }
  }, [
    enabled,
    rotateX,
    rotateY,
    scale,
    lightX,
    lightY,
    lightOpacity,
    smoothX,
    smoothY,
    smoothScale,
    smoothLightOpacity,
  ]);

  useEffect(() => {
    if (!glare) {
      lightOpacity.jump(0);

      smoothLightOpacity.jump(0);
    }
  }, [glare, lightOpacity, smoothLightOpacity]);

  return (
    <div
      className={`id-tilt-wrapper ${className}`}
      style={{
        perspective: `${perspective}px`,
      }}
      onPointerMove={enabled ? handlePointerMove : undefined}
      onPointerLeave={reset}
      onPointerCancel={reset}
      onBlur={reset}
    >
      <motion.div
        className="id-tilt-card"
        style={{
          rotateX: enabled ? smoothX : 0,

          rotateY: enabled ? smoothY : 0,

          scale: enabled ? smoothScale : 1,

          transformStyle: "preserve-3d",
        }}
      >
        <div className="id-tilt-content">{children}</div>

        {enabled && glare && (
          <motion.div
            className="id-tilt-glare"
            style={{
              background: glareBackground,

              opacity: smoothLightOpacity,
            }}
            aria-hidden="true"
          />
        )}
      </motion.div>
    </div>
  );
}
