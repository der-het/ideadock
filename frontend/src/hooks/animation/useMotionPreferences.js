import { useSyncExternalStore } from "react";

/* =========================================================
   IDEADOCK — ANIMATION PREFERENCES
========================================================= */

const queries = {
  reducedMotion: "(prefers-reduced-motion: reduce)",
  finePointer: "(pointer: fine)",
  hover: "(hover: hover)",
};

function subscribe(callback) {
  const mediaQueries = Object.values(queries).map((query) =>
    window.matchMedia(query),
  );

  mediaQueries.forEach((media) => {
    media.addEventListener("change", callback);
  });

  return () => {
    mediaQueries.forEach((media) => {
      media.removeEventListener("change", callback);
    });
  };
}

function getSnapshot() {
  if (typeof window === "undefined") {
    return 1;
  }

  let flags = 0;

  if (window.matchMedia(queries.reducedMotion).matches) {
    flags |= 1;
  }

  if (window.matchMedia(queries.finePointer).matches) {
    flags |= 2;
  }

  if (window.matchMedia(queries.hover).matches) {
    flags |= 4;
  }

  return flags;
}

function getServerSnapshot() {
  return 1;
}

export default function useMotionPreferences() {
  const flags = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const reducedMotion = Boolean(flags & 1);
  const finePointer = Boolean(flags & 2);
  const canHover = Boolean(flags & 4);

  return {
    reducedMotion,
    finePointer,
    canHover,

    allowCustomCursor: finePointer && canHover && !reducedMotion,

    allowAdvancedMotion: !reducedMotion,

    allowPointerEffects: finePointer && canHover && !reducedMotion,
  };
}
