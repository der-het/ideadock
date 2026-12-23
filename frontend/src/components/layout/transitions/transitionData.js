export const TRANSITION_SETTINGS = Object.freeze({
  duration: 0.85,
  ease: [0.76, 0, 0.24, 1],
  background: "#2563eb",
  foreground: "#ffffff",
});

export const EDITORIAL_TRANSITIONS = Object.freeze({
  "/": {
    number: "01",
    label: "HOME",
    title: "Find your people.",
    subtitle: "DISCOVER. CONNECT. COLLABORATE.",
  },

  "/about": {
    number: "02",
    label: "ABOUT",
    title: "Ideas need people.",
    subtitle: "THE PEOPLE BEHIND THE POSSIBILITY.",
  },
});

export function normalizeTransitionPath(pathname = "/") {
  const normalized = pathname.replace(/\/+$/, "");

  return normalized || "/";
}

export function isTransitionRoute(pathname) {
  const normalized = normalizeTransitionPath(pathname);

  return Object.prototype.hasOwnProperty.call(
    EDITORIAL_TRANSITIONS,
    normalized,
  );
}

export function getTransitionContent(pathname) {
  const normalized = normalizeTransitionPath(pathname);

  return EDITORIAL_TRANSITIONS[normalized] || null;
}

export function shouldAnimateTransition({
  previousPath,
  nextPath,
  reducedMotion = false,
}) {
  if (reducedMotion) return false;

  if (!previousPath || !nextPath) {
    return false;
  }

  const previous = normalizeTransitionPath(previousPath);

  const next = normalizeTransitionPath(nextPath);

  if (previous === next) return false;

  return isTransitionRoute(previous) && isTransitionRoute(next);
}
