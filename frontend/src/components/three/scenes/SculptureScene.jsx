import { lazy, Suspense } from "react";

import useCoreInteraction from "../../../hooks/animation/useCoreInteraction";

import SceneCanvas from "./SceneCanvas";

import "./SculptureScene.css";

const SculptureModel = lazy(() => import("../models/SculptureModel"));

const sculptureData = {
  ribbon: {
    number: "01",
    title: "Ideas in motion.",
    description: "Creativity is never a static process.",
    label: "Living ribbon sculpture",
  },

  connection: {
    number: "02",
    title: "Better together.",
    description: "Individual potential becomes collective progress.",
    label: "Interconnected human connection sculpture",
  },

  fragments: {
    number: "03",
    title: "Beyond the individual.",
    description: "Different pieces. One shared direction.",
    label: "Fragmenting geometric identity sculpture",
  },

  infinity: {
    number: "04",
    title: "Potential without limits.",
    description: "Every connection creates another possibility.",
    label: "Infinite potential metallic sculpture",
  },
};

export default function SculptureScene({
  variant = "ribbon",
  className = "",
  dark = false,
  quality = "auto",
  height = "clamp(380px, 70svh, 760px)",
  color = "#2563eb",
  scale = 1,
  interactive = true,
  scrollDriven = true,
  autoRotate = true,
  showCaption = true,
  influence,
  title,
  description,
}) {
  const data = sculptureData[variant] || sculptureData.ribbon;

  const interaction = useCoreInteraction({
    scrollDriven: interactive && scrollDriven,
  });

  const amount =
    typeof influence === "number"
      ? influence
      : interactive
        ? interaction.explosion
        : 0;

  function handleClick(event) {
    if (!interactive) return;

    if (event.detail > 1) return;

    interaction.handleBackgroundClick();
  }

  return (
    <figure
      className={[
        "id-sculpture",
        dark ? "id-sculpture-dark" : "id-sculpture-light",
        `id-sculpture-${variant}`,
        interaction.dragging ? "is-dragging" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label={data.label}
    >
      <div
        ref={interaction.rootRef}
        className="id-sculpture-stage"
        {...(interactive ? interaction.handlers : {})}
        onClick={handleClick}
      >
        <SceneCanvas
          dark={dark}
          quality={quality}
          height={height}
          controls={false}
          decorative={!interactive}
          continuous={!interaction.reducedMotion}
          label={data.label}
          camera={{
            position: [4.5, 2.8, 7.5],
            fov: 40,
            near: 0.1,
            far: 100,
          }}
        >
          {({ quality: profile, active, reducedMotion }) => (
            <Suspense fallback={null}>
              <SculptureModel
                variant={variant}
                quality={profile}
                active={active}
                reducedMotion={reducedMotion}
                influence={amount}
                pointerRef={interactive ? interaction.pointerRef : undefined}
                rotationRef={interactive ? interaction.rotationRef : undefined}
                dragging={interaction.dragging}
                autoRotate={autoRotate}
                scale={scale}
                color={color}
              />
            </Suspense>
          )}
        </SceneCanvas>
      </div>

      {showCaption && (
        <figcaption className="id-sculpture-caption">
          <div className="id-sculpture-index">
            IDEADOCK / FORM {data.number}
          </div>

          <div className="id-sculpture-caption-content">
            <h3>{title || data.title}</h3>

            <p>{description || data.description}</p>
          </div>

          {interactive && (
            <span className="id-sculpture-hint" aria-hidden="true">
              <span className="id-sculpture-desktop-hint">
                Hover · Drag · Explore
              </span>

              <span className="id-sculpture-touch-hint">
                Tap · Swipe · Explore
              </span>
            </span>
          )}
        </figcaption>
      )}
    </figure>
  );
}
