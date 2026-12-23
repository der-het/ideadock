import { useEffect, useMemo, useState } from "react";

import useMotionPreferences from "./useMotionPreferences";

const profiles = {
  low: {
    name: "low",
    dpr: [1, 1],
    antialias: false,
    shadows: false,
    shadowSize: 512,
    segments: 24,
    particles: 20,
    transmissionSamples: 2,
    transmissionResolution: 128,
  },

  medium: {
    name: "medium",
    dpr: [1, 1.5],
    antialias: true,
    shadows: true,
    shadowSize: 1024,
    segments: 48,
    particles: 45,
    transmissionSamples: 4,
    transmissionResolution: 256,
  },

  high: {
    name: "high",
    dpr: [1, 2],
    antialias: true,
    shadows: true,
    shadowSize: 2048,
    segments: 64,
    particles: 80,
    transmissionSamples: 6,
    transmissionResolution: 512,
  },
};

function detectQuality() {
  if (typeof window === "undefined") {
    return "medium";
  }

  const compact = window.matchMedia("(max-width: 768px)").matches;

  const coarse = window.matchMedia("(pointer: coarse)").matches;

  const memory = navigator.deviceMemory || 8;

  const cores = navigator.hardwareConcurrency || 4;

  const saveData = navigator.connection?.saveData === true;

  if (saveData || memory <= 2 || cores <= 2) {
    return "low";
  }

  if (compact || coarse || memory <= 4 || cores <= 4) {
    return "medium";
  }

  return "high";
}

export default function useSceneQuality(preference = "auto") {
  const { reducedMotion } = useMotionPreferences();

  const [automaticQuality, setAutomaticQuality] = useState(detectQuality);

  useEffect(() => {
    function update() {
      setAutomaticQuality(detectQuality());
    }

    window.addEventListener("resize", update);

    const connection = navigator.connection;

    connection?.addEventListener?.("change", update);

    return () => {
      window.removeEventListener("resize", update);

      connection?.removeEventListener?.("change", update);
    };
  }, []);

  return useMemo(() => {
    const selected = reducedMotion
      ? "low"
      : profiles[preference]
        ? preference
        : automaticQuality;

    return {
      ...profiles[selected],

      reducedMotion,

      allowAnimation: !reducedMotion,
    };
  }, [preference, automaticQuality, reducedMotion]);
}
