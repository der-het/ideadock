import { lazy, Suspense, useState } from "react";

import { AnimatePresence, motion } from "motion/react";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import { PHYSICS_OBJECTS } from "../models/physicsData";

import SceneCanvas from "./SceneCanvas";

import "./PhysicsPlayground.css";

const PhysicsWorld = lazy(() => import("../models/PhysicsWorld"));

export default function PhysicsPlayground({
  className = "",
  quality = "auto",
  height = "clamp(440px, 75svh, 760px)",
}) {
  const { reducedMotion } = useMotionPreferences();

  const [hovered, setHovered] = useState(null);

  const [selected, setSelected] = useState(null);

  const [scatterSignal, setScatterSignal] = useState(0);

  const current = selected || hovered;

  function selectFeature(feature) {
    setSelected((previous) => (previous?.id === feature.id ? null : feature));
  }

  function scatter() {
    if (reducedMotion) return;

    setSelected(null);
    setHovered(null);

    setScatterSignal((previous) => previous + 1);
  }

  return (
    <section
      className={["id-physics-playground", className].filter(Boolean).join(" ")}
      aria-label="Explore the IDEADOCK ecosystem"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setSelected(null);
          setHovered(null);
        }
      }}
    >
      <header className="id-physics-heading">
        <span className="id-physics-eyebrow">IDEADOCK / INTERACTIVE LAB</span>

        <h2>
          Make
          <br />
          connections.
        </h2>

        <p>
          Every opportunity, person and idea becomes part of something bigger.
        </p>
      </header>

      <div className="id-physics-stage" onDoubleClick={scatter}>
        <SceneCanvas
          quality={quality}
          dark={false}
          height={height}
          controls={false}
          continuous={!reducedMotion}
          decorative={false}
          label="Interactive physical IDEADOCK feature objects"
          camera={{
            position: [0, 5.8, 12.5],
            fov: 43,
            near: 0.1,
            far: 100,
          }}
        >
          {({ quality: profile, active, reducedMotion: sceneReduced }) => (
            <Suspense fallback={null}>
              <PhysicsWorld
                quality={profile}
                active={active}
                reducedMotion={sceneReduced || reducedMotion}
                scatterSignal={scatterSignal}
                onHover={setHovered}
                onSelect={selectFeature}
              />
            </Suspense>
          )}
        </SceneCanvas>
      </div>

      <div className="id-physics-information">
        <AnimatePresence mode="wait">
          <motion.div
            key={current?.id || "intro"}
            initial={{
              opacity: 0,
              y: reducedMotion ? 0 : 12,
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
              duration: reducedMotion ? 0 : 0.2,
            }}
          >
            <span className="id-physics-info-label">
              {current ? "EXPLORE THE ECOSYSTEM" : "CONNECTED BY DESIGN"}
            </span>

            <h3>{current?.label || "Everything works together."}</h3>

            <p>
              {current?.description ||
                "Explore the features that connect opportunities, recruitment and teamwork."}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <nav className="id-physics-features" aria-label="IDEADOCK features">
        {PHYSICS_OBJECTS.map((feature) => (
          <button
            key={feature.id}
            type="button"
            className={[
              "id-physics-feature",
              selected?.id === feature.id ? "is-selected" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            aria-pressed={selected?.id === feature.id}
            onClick={() => selectFeature(feature)}
          >
            <span
              className="id-physics-feature-dot"
              style={{
                backgroundColor: feature.color,
              }}
              aria-hidden="true"
            />

            {feature.label}
          </button>
        ))}
      </nav>

      {!reducedMotion && (
        <p className="id-physics-instructions" aria-hidden="true">
          <span className="id-physics-desktop-hint">
            Hover · Drag · Throw · Double click
          </span>

          <span className="id-physics-touch-hint">
            Drag · Release · Explore
          </span>
        </p>
      )}

      <span className="id-physics-sr-only" role="status">
        {selected
          ? `${selected.label}. ${selected.description}`
          : "Explore IDEADOCK features"}
      </span>
    </section>
  );
}
