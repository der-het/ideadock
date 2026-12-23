import { createContext, useContext, useEffect, useMemo } from "react";

import { MotionConfig } from "motion/react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

import useMotionPreferences from "../../hooks/animation/useMotionPreferences";

import GlobalCursor from "./cursor/GlobalCursor";

import "../../styles/animation/motion.css";

/* =========================================================
   IDEADOCK — GLOBAL ANIMATION PROVIDER
   Beyond the Interface
========================================================= */

gsap.registerPlugin(ScrollTrigger, useGSAP);

const AnimationContext = createContext(null);

export function MotionProvider({ children }) {
  const {
    reducedMotion,
    finePointer,
    canHover,
    allowCustomCursor,
    allowAdvancedMotion,
    allowPointerEffects,
  } = useMotionPreferences();

  useEffect(() => {
    const root = document.documentElement;

    root.dataset.idMotion = reducedMotion ? "reduced" : "full";

    root.dataset.idPointer = finePointer ? "fine" : "coarse";

    return () => {
      delete root.dataset.idMotion;
      delete root.dataset.idPointer;
    };
  }, [reducedMotion, finePointer]);

  const value = useMemo(
    () => ({
      reducedMotion,
      finePointer,
      canHover,
      allowCustomCursor,
      allowAdvancedMotion,
      allowPointerEffects,
    }),
    [
      reducedMotion,
      finePointer,
      canHover,
      allowCustomCursor,
      allowAdvancedMotion,
      allowPointerEffects,
    ],
  );

  return (
    <AnimationContext.Provider value={value}>
      <MotionConfig reducedMotion="user">
        {children}

        <GlobalCursor />
      </MotionConfig>
    </AnimationContext.Provider>
  );
}

export function useAnimation() {
  const context = useContext(AnimationContext);

  if (!context) {
    throw new Error("useAnimation must be used inside MotionProvider.");
  }

  return context;
}
