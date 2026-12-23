import { AnimatePresence, motion } from "motion/react";

import { CORE_MODULES } from "../models/coreData";

export default function CoreOverlay({
  selected,
  hovered,
  bursting,
  dragging,
  explosion,
  reducedMotion,
  onSelect,
}) {
  const current = selected || hovered;

  const status = bursting
    ? "Reconstructing architecture"
    : dragging
      ? "Exploring spatial structure"
      : selected
        ? "Module selected"
        : explosion > 0.65
          ? "Exploded architecture"
          : "Connected architecture";

  return (
    <div className="id-core-overlay">
      <header className="id-core-heading">
        <span className="id-core-eyebrow">IDEADOCK / CORE 01</span>

        <h3>Connected by design.</h3>

        <p>Nine systems. One platform.</p>
      </header>

      <div className="id-core-status" aria-hidden="true">
        <span className="id-core-status-dot" />

        {status}
      </div>

      <div className="id-core-information">
        <AnimatePresence mode="wait">
          {current ? (
            <motion.div
              key={current.id}
              className="id-core-info-card"
              initial={{
                opacity: 0,
                y: reducedMotion ? 0 : 14,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: reducedMotion ? 0 : -8,
              }}
              transition={{
                duration: reducedMotion ? 0 : 0.22,
              }}
            >
              <span className="id-core-module-number">
                MODULE {current.number}
                {" — "}
                {current.feature}
              </span>

              <h4>{current.title}</h4>

              <p>{current.description}</p>
            </motion.div>
          ) : (
            <motion.div
              key="intro"
              className="id-core-info-card"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: reducedMotion ? 0 : 0.2,
              }}
            >
              <span className="id-core-module-number">THE IDEADOCK SYSTEM</span>

              <h4>Built around people.</h4>

              <p>
                Explore the interconnected systems behind opportunities,
                recruitment and collaboration.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <nav
        className="id-core-module-navigation"
        aria-label="Explore IDEADOCK features"
      >
        {CORE_MODULES.map((module) => (
          <button
            key={module.id}
            type="button"
            className={[
              "id-core-module-link",

              selected?.id === module.id ? "is-selected" : "",

              hovered?.id === module.id ? "is-hovered" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            aria-pressed={selected?.id === module.id}
            aria-label={`Explore ${module.feature}`}
            title={module.feature}
            onClick={() => onSelect(module)}
          >
            <span>{module.number}</span>

            <span className="id-core-module-label">{module.feature}</span>
          </button>
        ))}
      </nav>

      <div className="id-core-instructions" aria-hidden="true">
        <span className="id-core-desktop-hint">
          Hover to discover
          {" · "}
          Drag to rotate
          {" · "}
          Select to explore
        </span>

        <span className="id-core-touch-hint">
          Swipe to rotate
          {" · "}
          Tap to explore
        </span>
      </div>

      <span className="id-core-sr-only" role="status">
        {selected
          ? `${selected.feature}. ${selected.description}`
          : "No module selected"}
      </span>
    </div>
  );
}
