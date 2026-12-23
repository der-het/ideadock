import { useCallback, useEffect, useRef } from "react";

import useMotionPreferences from "./useMotionPreferences";

const colors = [
  "#004ac6",
  "#2563eb",
  "#60a5fa",
  "#93c5fd",
  "#dfebff",
  "#ffffff",
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export default function useCelebration() {
  const { reducedMotion } = useMotionPreferences();

  const mountedRef = useRef(false);

  const reducedRef = useRef(reducedMotion);

  const instanceRef = useRef(null);

  const canvasRef = useRef(null);

  const lastBurstRef = useRef(0);

  useEffect(() => {
    reducedRef.current = reducedMotion;

    if (reducedMotion) {
      instanceRef.current?.reset();
    }
  }, [reducedMotion]);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      instanceRef.current?.reset();

      instanceRef.current = null;

      canvasRef.current?.remove();

      canvasRef.current = null;
    };
  }, []);

  const celebrate = useCallback(
    async ({ event, x = 0.5, y = 0.6, intensity = 1, type = "burst" } = {}) => {
      if (!mountedRef.current || reducedRef.current || document.hidden) {
        return false;
      }

      const now = performance.now();

      if (lastBurstRef.current && now - lastBurstRef.current < 700) {
        return false;
      }

      lastBurstRef.current = now;

      if (
        event &&
        Number.isFinite(event.clientX) &&
        Number.isFinite(event.clientY)
      ) {
        x = event.clientX / Math.max(1, window.innerWidth);

        y = event.clientY / Math.max(1, window.innerHeight);
      }

      const origin = {
        x: clamp(x, 0, 1),
        y: clamp(y, 0, 1),
      };

      const strength = clamp(intensity, 0.25, 2);

      try {
        const module = await import("canvas-confetti");

        if (!mountedRef.current || reducedRef.current || document.hidden) {
          return false;
        }

        if (!instanceRef.current) {
          const canvas = document.createElement("canvas");

          canvas.setAttribute("aria-hidden", "true");

          Object.assign(canvas.style, {
            position: "fixed",
            inset: "0",
            width: "100%",
            height: "100%",
            pointerEvents: "none",
            zIndex: "2147483645",
          });

          document.body.appendChild(canvas);

          canvasRef.current = canvas;

          instanceRef.current = module.default.create(canvas, {
            resize: true,
            useWorker: false,
            disableForReducedMotion: true,
          });
        }

        const confetti = instanceRef.current;

        const baseOptions = {
          origin,
          colors,

          disableForReducedMotion: true,

          ticks: 120,

          gravity: 0.95,

          decay: 0.91,

          scalar: 0.85,
        };

        if (type === "stars") {
          confetti({
            ...baseOptions,

            particleCount: Math.round(40 * strength),

            spread: 90,

            startVelocity: 32,

            shapes: ["star"],
          });
        } else if (type === "fountain") {
          confetti({
            ...baseOptions,

            particleCount: Math.round(65 * strength),

            angle: 90,

            spread: 50,

            startVelocity: 45,
          });
        } else {
          confetti({
            ...baseOptions,

            particleCount: Math.round(55 * strength),

            spread: 110,

            startVelocity: 34,
          });

          confetti({
            ...baseOptions,

            particleCount: Math.round(20 * strength),

            spread: 160,

            startVelocity: 20,

            scalar: 0.65,
          });
        }

        return true;
      } catch (error) {
        console.warn("Celebration effect unavailable:", error);

        return false;
      }
    },
    [],
  );

  return celebrate;
}
