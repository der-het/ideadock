import { useEffect, useRef, useState } from "react";

import { motion, useScroll, useTransform } from "motion/react";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import "./Scroll.css";

export default function HorizontalScroll({
  children,
  className = "",
  speed = 1,
  top = 0,
  disabled = false,
}) {
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);

  const [distance, setDistance] = useState(0);

  const [viewportHeight, setViewportHeight] = useState(0);

  const [wideScreen, setWideScreen] = useState(false);

  const { allowAdvancedMotion, finePointer } = useMotionPreferences();

  useEffect(() => {
    const media = window.matchMedia("(min-width: 900px)");

    function update() {
      setWideScreen(media.matches);
    }

    update();

    media.addEventListener("change", update);

    return () => {
      media.removeEventListener("change", update);
    };
  }, []);

  const enabled = allowAdvancedMotion && finePointer && wideScreen && !disabled;

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;

    if (!viewport || !track) {
      return undefined;
    }

    function measure() {
      setDistance(Math.max(0, track.scrollWidth - viewport.clientWidth));

      setViewportHeight(viewport.clientHeight);
    }

    measure();

    const observer = new ResizeObserver(measure);

    observer.observe(viewport);
    observer.observe(track);

    window.addEventListener("resize", measure);

    return () => {
      observer.disconnect();

      window.removeEventListener("resize", measure);
    };
  }, [enabled]);

  const active = enabled && distance > 0;

  const { scrollYProgress } = useScroll({
    target: sectionRef,

    offset: [`start ${top}px`, "end end"],
  });

  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);

  const sectionHeight = viewportHeight + distance / Math.max(0.1, speed);

  return (
    <section
      ref={sectionRef}
      className={[
        "id-horizontal-section",
        active ? "id-horizontal-active" : "id-horizontal-native",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        height: active ? `${sectionHeight}px` : undefined,

        "--id-horizontal-top": `${top}px`,
      }}
    >
      <div
        ref={viewportRef}
        className="id-horizontal-viewport"
        tabIndex={active ? undefined : 0}
        role={active ? undefined : "region"}
        aria-label={active ? undefined : "Scrollable gallery"}
      >
        <motion.div
          ref={trackRef}
          className="id-horizontal-track"
          style={{
            x: active ? x : 0,
          }}
        >
          {children}
        </motion.div>
      </div>
    </section>
  );
}
