import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";

import {
  BufferGeometry,
  BufferAttribute,
  DynamicDrawUsage,
  MathUtils,
} from "three";

import { RibbonMaterial } from "../materials/SculptureMaterials";

function writeRibbon(geometry, segments, columns, time, influence) {
  const positions = geometry.attributes.position.array;

  let index = 0;

  for (let i = 0; i <= segments; i++) {
    const u = (i / segments) * Math.PI * 2;

    const wave = Math.sin(u * 3 + time) * influence * 0.24;

    const radius = 1.35 + Math.cos(u * 3) * 0.28 + wave;

    const twist = u * 2 + Math.sin(u * 2 + time) * influence * 0.4;

    for (let j = 0; j <= columns; j++) {
      const v = (j / columns - 0.5) * 0.72;

      const radial = radius + Math.cos(twist) * v;

      positions[index++] = Math.cos(u) * radial;

      positions[index++] = Math.sin(u * 2) * 0.62 + Math.sin(twist) * v;

      positions[index++] = Math.sin(u) * radial;
    }
  }

  geometry.attributes.position.needsUpdate = true;

  geometry.computeVertexNormals();
}

function createRibbon(segments, columns) {
  const geometry = new BufferGeometry();

  const positions = new Float32Array((segments + 1) * (columns + 1) * 3);

  geometry.setAttribute(
    "position",
    new BufferAttribute(positions, 3).setUsage(DynamicDrawUsage),
  );

  const indices = [];

  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < columns; j++) {
      const a = i * (columns + 1) + j;

      const b = a + columns + 1;

      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }

  geometry.setIndex(indices);

  writeRibbon(geometry, segments, columns, 0, 0);

  geometry.computeBoundingSphere();

  return geometry;
}

export default function LivingRibbon({
  quality,
  active = true,
  reducedMotion = false,
  influence = 0,
  color = "#2563eb",
}) {
  const segments = quality?.name === "low" ? 96 : 192;

  const columns = quality?.name === "low" ? 6 : 12;

  const meshRef = useRef(null);

  const timeRef = useRef(0);
  const influenceRef = useRef(0);

  const geometry = useMemo(
    () => createRibbon(segments, columns),
    [segments, columns],
  );

  useFrame((_, delta) => {
    if (!active || reducedMotion) return;

    const dt = Math.min(delta, 0.05);

    timeRef.current += dt * 0.65;

    influenceRef.current = MathUtils.damp(
      influenceRef.current,
      0.25 + influence * 0.75,
      4,
      dt,
    );

    writeRibbon(
      geometry,
      segments,
      columns,
      timeRef.current,
      influenceRef.current,
    );

    if (meshRef.current) {
      meshRef.current.rotation.z = Math.sin(timeRef.current * 0.4) * 0.12;
    }
  });

  return (
    <mesh
      ref={meshRef}
      rotation={[0.35, 0, -0.25]}
      frustumCulled={false}
      castShadow
    >
      <primitive object={geometry} attach="geometry" />

      <RibbonMaterial color={color} />
    </mesh>
  );
}
