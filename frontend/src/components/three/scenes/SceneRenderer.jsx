import { Suspense, useEffect } from "react";

import { Canvas, useThree } from "@react-three/fiber";

import { OrbitControls } from "@react-three/drei";

import { ACESFilmicToneMapping, SRGBColorSpace } from "three";

import SceneLighting from "./SceneLighting";

function ContextMonitor({ onContextLost }) {
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    const canvas = gl.domElement;

    function handleLost(event) {
      event.preventDefault();

      onContextLost?.();
    }

    canvas.addEventListener("webglcontextlost", handleLost, false);

    return () => {
      canvas.removeEventListener("webglcontextlost", handleLost, false);
    };
  }, [gl, onContextLost]);

  return null;
}

function SceneContent({
  children,
  quality,
  active,
  dark,
  controls,
  lighting,
  environment,
  onContextLost,
}) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (active) {
      invalidate();
    }
  }, [active, invalidate]);

  return (
    <>
      <ContextMonitor onContextLost={onContextLost} />

      {lighting && (
        <SceneLighting
          dark={dark}
          quality={quality}
          environment={environment}
        />
      )}

      <Suspense fallback={null}>
        {typeof children === "function"
          ? children({
              quality,

              active,

              reducedMotion: quality.reducedMotion,
            })
          : children}
      </Suspense>

      {controls && active && (
        <OrbitControls
          makeDefault
          enablePan={false}
          enableZoom={false}
          enableRotate
          enableDamping={!quality.reducedMotion}
          dampingFactor={0.08}
          rotateSpeed={0.65}
          minPolarAngle={Math.PI * 0.15}
          maxPolarAngle={Math.PI * 0.85}
          autoRotate={false}
        />
      )}
    </>
  );
}

export default function SceneRenderer({
  children,
  quality,
  active = true,
  continuous = true,
  dark = false,
  controls = false,
  lighting = true,
  environment = true,
  camera = {},
  onContextLost,
}) {
  const frameLoop = !active
    ? "never"
    : continuous && quality.allowAnimation
      ? "always"
      : "demand";

  return (
    <Canvas
      className="id-webgl-canvas"
      frameloop={frameLoop}
      dpr={quality.dpr}
      shadows={quality.shadows}
      camera={{
        position: [0, 1.2, 7],
        fov: 42,
        near: 0.1,
        far: 100,

        ...camera,
      }}
      gl={{
        alpha: true,
        antialias: quality.antialias,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false,
      }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = SRGBColorSpace;

        gl.toneMapping = ACESFilmicToneMapping;

        gl.toneMappingExposure = 1;

        gl.setClearColor(0x000000, 0);
      }}
    >
      <SceneContent
        quality={quality}
        active={active}
        dark={dark}
        controls={controls}
        lighting={lighting}
        environment={environment}
        onContextLost={onContextLost}
      >
        {children}
      </SceneContent>
    </Canvas>
  );
}
