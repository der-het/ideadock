/* =========================================================
   IDEADOCK — GLOBAL ANIMATION ACTIVITY
   Viewport, visibility and motion lifecycle management
   Batch 24.9.5.2
========================================================= */

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

import useMotionPreferences from "./useMotionPreferences.js";

/* =========================================================
   SHARED PAGE VISIBILITY STORE
========================================================= */

const visibilitySubscribers = new Set();

function getPageVisibility() {
  if (typeof document === "undefined") {
    return false;
  }

  return !document.hidden;
}

function getServerVisibility() {
  return false;
}

function notifyVisibilitySubscribers() {
  for (const subscriber of visibilitySubscribers) {
    subscriber();
  }
}

function subscribeToVisibility(subscriber) {
  if (typeof document === "undefined") {
    return () => {};
  }

  visibilitySubscribers.add(subscriber);

  if (visibilitySubscribers.size === 1) {
    document.addEventListener("visibilitychange", notifyVisibilitySubscribers);
  }

  return () => {
    visibilitySubscribers.delete(subscriber);

    if (visibilitySubscribers.size === 0) {
      document.removeEventListener(
        "visibilitychange",
        notifyVisibilitySubscribers,
      );
    }
  };
}

/* =========================================================
   PAGE VISIBILITY HOOK
========================================================= */

export function usePageVisibility() {
  return useSyncExternalStore(
    subscribeToVisibility,
    getPageVisibility,
    getServerVisibility,
  );
}

/* =========================================================
   ANIMATION ACTIVITY POLICY
========================================================= */

export function resolveAnimationActivity({
  enabled = true,
  pageVisible = true,
  inViewport = true,
  reducedMotion = false,
  respectReducedMotion = true,
} = {}) {
  if (!enabled) {
    return {
      active: false,
      reason: "disabled",
    };
  }

  if (respectReducedMotion && reducedMotion) {
    return {
      active: false,
      reason: "reduced-motion",
    };
  }

  if (!pageVisible) {
    return {
      active: false,
      reason: "page-hidden",
    };
  }

  if (!inViewport) {
    return {
      active: false,
      reason: "offscreen",
    };
  }

  return {
    active: true,
    reason: "active",
  };
}

/* =========================================================
   MAIN ANIMATION ACTIVITY HOOK
========================================================= */

export default function useAnimationActivity({
  enabled = true,
  observeViewport = true,
  rootMargin = "120px",
  threshold = 0,
  respectReducedMotion = true,
} = {}) {
  const pageVisible = usePageVisibility();

  const { reducedMotion } = useMotionPreferences();

  const [element, setElement] = useState(null);

  const [observation, setObservation] = useState(null);

  /*
    Callback ref supports elements that mount,
    unmount or change during route transitions.
  */

  const rootRef = useCallback((node) => {
    setElement(node);
  }, []);

  /* =====================================================
     VIEWPORT OBSERVATION
  ===================================================== */

  useEffect(() => {
    if (
      !enabled ||
      !observeViewport ||
      !element ||
      !pageVisible ||
      (respectReducedMotion && reducedMotion)
    ) {
      return undefined;
    }

    if (typeof IntersectionObserver === "undefined") {
      setObservation({
        element,
        rootMargin,
        threshold,
        visible: true,
      });

      return undefined;
    }

    let disposed = false;

    const observer = new IntersectionObserver(
      (entries) => {
        if (disposed) {
          return;
        }

        const entry = entries.find((item) => item.target === element);

        if (!entry) {
          return;
        }

        const visible =
          entry.isIntersecting && entry.intersectionRatio >= threshold;

        setObservation((previous) => {
          if (
            previous?.element === element &&
            previous?.rootMargin === rootMargin &&
            previous?.threshold === threshold &&
            previous?.visible === visible
          ) {
            return previous;
          }

          return {
            element,
            rootMargin,
            threshold,
            visible,
          };
        });
      },
      {
        root: null,
        rootMargin,
        threshold,
      },
    );

    observer.observe(element);

    return () => {
      disposed = true;

      observer.disconnect();
    };
  }, [
    element,
    enabled,
    observeViewport,
    pageVisible,
    reducedMotion,
    respectReducedMotion,
    rootMargin,
    threshold,
  ]);

  /* =====================================================
     RESOLVE CURRENT ACTIVITY
  ===================================================== */

  const observationMatches =
    observation?.element === element &&
    observation?.rootMargin === rootMargin &&
    observation?.threshold === threshold;

  const inViewport =
    !observeViewport ||
    Boolean(element && observationMatches && observation?.visible);

  const activity = resolveAnimationActivity({
    enabled,
    pageVisible,
    inViewport,
    reducedMotion,
    respectReducedMotion,
  });

  return {
    rootRef,

    element,

    active: activity.active,

    paused: !activity.active,

    reason: activity.reason,

    pageVisible,

    inViewport,

    reducedMotion,
  };
}
