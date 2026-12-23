import { useEffect, useState } from "react";

import { motion, useMotionValue, animate } from "motion/react";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import "./Gestures.css";

export default function Draggable({
  children,
  className = "",
  constraints,
  axis = true,
  elasticity = 0.2,
  momentum = true,
  snapBack = false,
  disabled = false,
  onDragStart,
  onDragEnd,
}) {
  const { allowAdvancedMotion } = useMotionPreferences();

  const enabled = allowAdvancedMotion && !disabled;

  const [dragging, setDragging] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  useEffect(() => {
    if (!enabled) {
      x.stop();
      y.stop();

      x.set(0);
      y.set(0);

      setDragging(false);
    }
  }, [enabled, x, y]);

  useEffect(() => {
    return () => {
      x.stop();
      y.stop();
    };
  }, [x, y]);

  function handleStart(event, info) {
    x.stop();
    y.stop();

    setDragging(true);

    onDragStart?.(event, info);
  }

  function handleEnd(event, info) {
    setDragging(false);

    if (snapBack) {
      const transition = {
        type: "spring",
        stiffness: 260,
        damping: 22,
      };

      animate(x, 0, transition);
      animate(y, 0, transition);
    }

    onDragEnd?.(event, info);
  }

  return (
    <motion.div
      className={["id-draggable", dragging ? "id-dragging" : "", className]
        .filter(Boolean)
        .join(" ")}
      data-cursor={enabled ? "drag" : undefined}
      data-drag-enabled={enabled}
      drag={enabled ? axis : false}
      dragConstraints={
        constraints || {
          left: -80,
          right: 80,
          top: -80,
          bottom: 80,
        }
      }
      dragElastic={elasticity}
      dragMomentum={momentum && !snapBack}
      dragTransition={{
        bounceStiffness: 300,
        bounceDamping: 25,
        power: 0.35,
        timeConstant: 250,
      }}
      style={{ x, y }}
      whileDrag={
        enabled
          ? {
              scale: 1.07,
              rotate: -3,
              zIndex: 20,
            }
          : undefined
      }
      transition={{
        type: "spring",
        stiffness: 250,
        damping: 22,
      }}
      onDragStart={handleStart}
      onDragEnd={handleEnd}
    >
      {children}
    </motion.div>
  );
}
