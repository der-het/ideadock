import { useEffect } from "react";

import { motion, useMotionValue, useSpring } from "motion/react";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences.js";

import { usePageVisibility } from "../../../hooks/animation/useAnimationActivity.js";

import usePointerFrame from "../../../hooks/animation/usePointerFrame.js";

import "./Interaction.css";

export default function Magnetic({
  children,
  className = "",
  strength = 0.28,
  maxDistance = 24,
  disabled = false,
}) {
  const { allowPointerEffects } = useMotionPreferences();

  const pageVisible = usePageVisibility();

  const enabled = allowPointerEffects && pageVisible && !disabled;

  const x = useMotionValue(0);

  const y = useMotionValue(0);

  const springX = useSpring(x, {
    stiffness: 220,
    damping: 19,
    mass: 0.65,
  });

  const springY = useSpring(y, {
    stiffness: 220,
    damping: 19,
    mass: 0.65,
  });

  function resetPosition() {
    x.set(0);
    y.set(0);
  }

  function updatePosition({ clientX, clientY, bounds }) {
    const centerX = bounds.left + bounds.width / 2;

    const centerY = bounds.top + bounds.height / 2;

    const offsetX = (clientX - centerX) * strength;

    const offsetY = (clientY - centerY) * strength;

    const distance = Math.hypot(offsetX, offsetY);

    const maximum = Math.max(0, maxDistance);

    const limit = distance > maximum ? maximum / distance : 1;

    x.set(offsetX * limit);

    y.set(offsetY * limit);
  }

  const { handlePointerMove, reset } = usePointerFrame({
    enabled,

    onMove: updatePosition,

    onReset: resetPosition,
  });

  useEffect(() => {
    if (!enabled) {
      x.jump(0);
      y.jump(0);

      springX.jump(0);
      springY.jump(0);
    }
  }, [enabled, x, y, springX, springY]);

  return (
    <div
      className={`id-magnetic ${className}`}
      onPointerMove={enabled ? handlePointerMove : undefined}
      onPointerLeave={reset}
      onPointerCancel={reset}
      onBlur={reset}
    >
      <motion.div
        className="id-magnetic-content"
        style={{
          x: enabled ? springX : 0,

          y: enabled ? springY : 0,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
