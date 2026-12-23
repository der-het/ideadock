import { useCallback, useLayoutEffect, useRef, useState } from "react";

import { useLocation } from "react-router-dom";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import {
  normalizeTransitionPath,
  shouldAnimateTransition,
  getTransitionContent,
} from "./transitionData";

export default function usePageTransition() {
  const location = useLocation();

  const { reducedMotion } = useMotionPreferences();

  const pathname = normalizeTransitionPath(location.pathname);

  const previousPathRef = useRef(pathname);
  const sequenceRef = useRef(0);

  const [transition, setTransition] = useState(null);

  useLayoutEffect(() => {
    const previousPath = previousPathRef.current;

    previousPathRef.current = pathname;

    if (previousPath === pathname) {
      if (reducedMotion) {
        setTransition(null);
      }

      return;
    }

    const animate = shouldAnimateTransition({
      previousPath,
      nextPath: pathname,
      reducedMotion,
    });

    if (!animate) {
      setTransition(null);
      return;
    }

    const content = getTransitionContent(pathname);

    if (!content) {
      setTransition(null);
      return;
    }

    sequenceRef.current += 1;

    setTransition({
      id: sequenceRef.current,
      pathname,
      content,
    });

    if (!location.hash) {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
      });
    }
  }, [pathname, location.hash, reducedMotion]);

  const completeTransition = useCallback((id) => {
    setTransition((current) => {
      if (!current || current.id !== id) {
        return current;
      }

      return null;
    });
  }, []);

  const activeTransition =
    !reducedMotion && transition?.pathname === pathname ? transition : null;

  return {
    pathname,
    transition: activeTransition,
    reducedMotion,
    completeTransition,
  };
}
