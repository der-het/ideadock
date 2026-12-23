import { lazy, Suspense, useState } from "react";

import SceneCanvas from "./SceneCanvas";

const IdeadockCore = lazy(() => import("../models/IdeadockCore"));

export default function CoreScene({
  className = "",
  dark = false,
  quality = "auto",
  height = "clamp(440px, 80svh, 900px)",
  exploded,
  autoRotate = true,
  controls = true,
  onModuleClick,
  onModuleHover,
}) {
  const [hovering, setHovering] = useState(false);

  const [touchExpanded, setTouchExpanded] = useState(false);

  const amount =
    typeof exploded === "number" ? exploded : hovering || touchExpanded ? 1 : 0;

  return (
    <div
      className={className}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") {
          setHovering(true);
        }
      }}
      onPointerLeave={() => {
        setHovering(false);
      }}
      onDoubleClick={() => {
        setTouchExpanded((previous) => !previous);
      }}
    >
      <SceneCanvas
        dark={dark}
        quality={quality}
        height={height}
        controls={controls}
        decorative={false}
        continuous
        label="IDEADOCK mechanical architecture"
        camera={{
          position: [7.5, 4.5, 10.5],
          fov: 43,
          near: 0.1,
          far: 100,
        }}
      >
        {({ quality: profile, active, reducedMotion }) => (
          <Suspense fallback={null}>
            <IdeadockCore
              quality={profile}
              active={active}
              reducedMotion={reducedMotion}
              exploded={reducedMotion ? 0 : amount}
              autoRotate={autoRotate}
              onModuleClick={onModuleClick}
              onModuleHover={onModuleHover}
            />
          </Suspense>
        )}
      </SceneCanvas>
    </div>
  );
}
