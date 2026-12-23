import { useEffect, useRef, useState } from "react";

import {
  motion,
  useMotionValue,
  useScroll,
  useVelocity,
  useSpring,
} from "motion/react";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences.js";

import useAnimationActivity from "../../../hooks/animation/useAnimationActivity.js";

import "./Typography.css";

function wrap(min, max, value) {
  const range = max - min;

  if (range <= 0) {
    return min;
  }

  return ((((value - min) % range) + range) % range) + min;
}

/* =========================================================
   ACTIVE MARQUEE ANIMATION DRIVER

   Mounted only when animation is eligible.
========================================================= */

function MarqueeAnimationDriver({
  x,
  groupWidth,
  speed,
  directionRef,
  hovering,
  pauseOnHover,
  allowPointerEffects,
  velocityStrength,
}) {
  const { scrollY } = useScroll();

  const scrollVelocity = useVelocity(scrollY);

  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 300,
  });

  useEffect(() => {
    if (!groupWidth) {
      return undefined;
    }

    let frameId = 0;
    let previousTime = null;
    let disposed = false;

    function animate(now) {
      frameId = 0;

      if (disposed || document.hidden) {
        previousTime = null;
        return;
      }

      const delta =
        previousTime === null
          ? 0
          : Math.min(Math.max(now - previousTime, 0), 40);

      previousTime = now;

      const velocity = smoothVelocity.get();

      if (Math.abs(velocity) > 30) {
        directionRef.current = velocity > 0 ? -1 : 1;
      }

      const acceleration = Math.min(Math.abs(velocity) * velocityStrength, 8);

      const hoverMultiplier =
        hovering.current && pauseOnHover && allowPointerEffects ? 0.15 : 1;

      const movement =
        directionRef.current *
        Math.abs(speed) *
        (1 + acceleration) *
        hoverMultiplier *
        (delta / 1000);

      if (movement !== 0) {
        x.set(wrap(-groupWidth, 0, x.get() + movement));
      }

      frameId = requestAnimationFrame(animate);
    }

    frameId = requestAnimationFrame(animate);

    return () => {
      disposed = true;

      if (frameId) {
        cancelAnimationFrame(frameId);
      }

      frameId = 0;
      previousTime = null;
    };
  }, [
    x,
    groupWidth,
    speed,
    directionRef,
    hovering,
    pauseOnHover,
    allowPointerEffects,
    velocityStrength,
    smoothVelocity,
  ]);

  return null;
}

/* =========================================================
   MAIN VELOCITY MARQUEE
========================================================= */

export default function VelocityMarquee({
  text = "IDEAS NEED PEOPLE",
  separator = "✳",
  speed = 65,
  direction = "left",
  className = "",
  pauseOnHover = true,
  velocityStrength = 0.006,
}) {
  const groupRef = useRef(null);

  const hovering = useRef(false);

  const [groupWidth, setGroupWidth] = useState(0);

  const { allowPointerEffects } = useMotionPreferences();

  const { rootRef, active, reducedMotion } = useAnimationActivity({
    rootMargin: "0px",
    threshold: 0.05,
  });

  const x = useMotionValue(0);

  const directionRef = useRef(direction === "right" ? 1 : -1);

  useEffect(() => {
    directionRef.current = direction === "right" ? 1 : -1;
  }, [direction]);

  /* =====================================================
     RESPONSIVE GROUP MEASUREMENT
  ===================================================== */

  useEffect(() => {
    if (reducedMotion || !groupRef.current) {
      return undefined;
    }

    const element = groupRef.current;

    let disposed = false;

    function measure() {
      if (disposed) {
        return;
      }

      const width = element.getBoundingClientRect().width;

      setGroupWidth((previous) => (previous === width ? previous : width));
    }

    measure();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure, { passive: true });

      return () => {
        disposed = true;

        window.removeEventListener("resize", measure);
      };
    }

    const observer = new ResizeObserver(measure);

    observer.observe(element);

    return () => {
      disposed = true;

      observer.disconnect();
    };
  }, [text, separator, reducedMotion]);

  /* =====================================================
     POSITION NORMALIZATION
  ===================================================== */

  useEffect(() => {
    if (groupWidth > 0) {
      const position = wrap(-groupWidth, 0, x.get());

      if (position !== x.get()) {
        x.set(position);
      }
    }
  }, [groupWidth, x]);

  /* =====================================================
     INACTIVE INTERACTION CLEANUP
  ===================================================== */

  useEffect(() => {
    if (!active || !allowPointerEffects) {
      hovering.current = false;
    }
  }, [active, allowPointerEffects]);

  /* =====================================================
     REDUCED-MOTION FALLBACK
  ===================================================== */

  if (reducedMotion) {
    return <div className={`id-marquee-static ${className}`}>{text}</div>;
  }

  /* =====================================================
     MARQUEE CONTENT
  ===================================================== */

  return (
    <div
      ref={rootRef}
      className={`id-velocity-marquee ${className}`}
      onPointerEnter={(event) => {
        if (allowPointerEffects && event.pointerType === "mouse") {
          hovering.current = true;
        }
      }}
      onPointerLeave={() => {
        hovering.current = false;
      }}
      onPointerCancel={() => {
        hovering.current = false;
      }}
      aria-label={text}
    >
      {active && groupWidth > 0 && (
        <MarqueeAnimationDriver
          x={x}
          groupWidth={groupWidth}
          speed={speed}
          directionRef={directionRef}
          hovering={hovering}
          pauseOnHover={pauseOnHover}
          allowPointerEffects={allowPointerEffects}
          velocityStrength={velocityStrength}
        />
      )}

      <motion.div className="id-marquee-track" style={{ x }} aria-hidden="true">
        {Array.from({
          length: 4,
        }).map((_, groupIndex) => (
          <div
            className="id-marquee-group"
            ref={groupIndex === 0 ? groupRef : undefined}
            key={groupIndex}
          >
            {Array.from({
              length: 4,
            }).map((_, itemIndex) => (
              <span className="id-marquee-item" key={itemIndex}>
                <span>{text}</span>

                <span className="id-marquee-separator">{separator}</span>
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
