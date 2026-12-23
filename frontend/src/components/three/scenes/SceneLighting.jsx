import { Environment, Lightformer } from "@react-three/drei";

export default function SceneLighting({
  dark = false,
  quality,
  environment = true,
}) {
  const shadows = quality?.shadows ?? true;

  const shadowSize = quality?.shadowSize ?? 1024;

  return (
    <>
      <ambientLight intensity={dark ? 0.45 : 0.8} />

      <hemisphereLight
        color="#eaf4ff"
        groundColor={dark ? "#101d35" : "#b9cce8"}
        intensity={dark ? 0.6 : 1}
      />

      <directionalLight
        position={[5, 8, 6]}
        color="#ffffff"
        intensity={dark ? 3 : 2.5}
        castShadow={shadows}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-near={0.5}
        shadow-camera-far={30}
        shadow-bias={-0.0001}
        shadow-normalBias={0.02}
      />

      <directionalLight
        position={[-5, 3, -4]}
        color="#93c5fd"
        intensity={dark ? 2.5 : 1.5}
      />

      <pointLight
        position={[0, -3, 4]}
        color="#2563eb"
        intensity={dark ? 12 : 5}
        distance={15}
        decay={2}
      />

      {environment && (
        <Environment
          resolution={quality?.name === "high" ? 256 : 128}
          frames={1}
        >
          <Lightformer
            form="rect"
            intensity={3}
            color="#ffffff"
            position={[0, 6, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[8, 4, 1]}
          />

          <Lightformer
            form="rect"
            intensity={2}
            color="#dbeafe"
            position={[-5, 1, 2]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[4, 7, 1]}
          />

          <Lightformer
            form="rect"
            intensity={2.5}
            color="#ffffff"
            position={[5, 2, -3]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[3, 6, 1]}
          />

          <Lightformer
            form="rect"
            intensity={1.5}
            color="#60a5fa"
            position={[0, 2, -6]}
            scale={[7, 4, 1]}
          />
        </Environment>
      )}
    </>
  );
}
