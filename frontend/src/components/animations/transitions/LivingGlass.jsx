import { useEffect } from "react";

import {
  motion,
  useMotionValue,
  useMotionTemplate,
  useSpring,
} from "motion/react";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences.js";

import useAnimationActivity from "../../../hooks/animation/useAnimationActivity.js";

import "./Cinematic.css";

export default function LivingGlass({
  children,
  className = "",
  blur = 18,
  radius = 24,
  reflection = true,
  dark = false,
}) {
  const { allowPointerEffects } = useMotionPreferences();

  const { rootRef, active } = useAnimationActivity({
    enabled: reflection || allowPointerEffects,
    rootMargin: "0px",
    threshold: 0.05,
  });

  const pointerActive = active && allowPointerEffects;

  const animateReflection = reflection && active;

  const x = useMotionValue(50);
  const y = useMotionValue(50);

  const opacity = useMotionValue(0);

  const smoothX = useSpring(x, {
    stiffness: 180,
    damping: 25,
  });

  const smoothY = useSpring(y, {
    stiffness: 180,
    damping: 25,
  });

  const smoothOpacity = useSpring(opacity, {
    stiffness: 180,
    damping: 25,
  });

  const background = useMotionTemplate`
    radial-gradient(
      220px circle at
      ${smoothX}% ${smoothY}%,
      rgba(255, 255, 255, 0.55),
      transparent 75%
    )
  `;

  useEffect(() => {
    if (!pointerActive) {
      x.jump(50);
      y.jump(50);

      opacity.jump(0);

      smoothX.jump(50);
      smoothY.jump(50);

      smoothOpacity.jump(0);
    }
  }, [pointerActive, x, y, opacity, smoothX, smoothY, smoothOpacity]);

  function handleMove(event) {
    if (!pointerActive || event.pointerType !== "mouse") {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();

    if (!bounds.width || !bounds.height) {
      return;
    }

    x.set(((event.clientX - bounds.left) / bounds.width) * 100);

    y.set(((event.clientY - bounds.top) / bounds.height) * 100);

    opacity.set(1);
  }

  function reset() {
    opacity.set(0);
  }

  return (
    <div
      ref={rootRef}
      className={[
        "id-living-glass",
        dark ? "id-living-glass-dark" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        "--id-living-blur": `${blur}px`,

        "--id-living-radius": `${radius}px`,
      }}
      onPointerMove={pointerActive ? handleMove : undefined}
      onPointerLeave={pointerActive ? reset : undefined}
      onPointerCancel={pointerActive ? reset : undefined}
    >
      {reflection && (
        <motion.div
          className="id-glass-reflection"
          animate={
            animateReflection
              ? {
                  x: ["-180%", "180%", "180%"],
                }
              : {
                  x: "-180%",
                }
          }
          transition={{
            duration: animateReflection ? 9 : 0,

            times: [0, 0.35, 1],

            repeat: animateReflection ? Infinity : 0,

            ease: "easeInOut",
          }}
          aria-hidden="true"
        />
      )}

      {pointerActive && (
        <motion.div
          className="id-glass-pointer-light"
          style={{
            background,
            opacity: smoothOpacity,
          }}
          aria-hidden="true"
        />
      )}

      <div className="id-living-glass-content">{children}</div>
    </div>
  );
}
