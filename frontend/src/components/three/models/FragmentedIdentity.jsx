import { useMemo, useRef } from "react";

import { useFrame } from "@react-three/fiber";

import {
  IcosahedronGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  Vector3,
  MathUtils,
} from "three";

import {
  RibbonMaterial,
  SilverMaterial,
  PearlMaterial,
} from "../materials/SculptureMaterials";

function createFragments(detail) {
  const source = new IcosahedronGeometry(1.5, detail);

  const positions = source.attributes.position;

  const fragments = [];

  for (let i = 0; i < positions.count; i += 3) {
    const a = new Vector3().fromBufferAttribute(positions, i);

    const b = new Vector3().fromBufferAttribute(positions, i + 1);

    const c = new Vector3().fromBufferAttribute(positions, i + 2);

    const center = a.clone().add(b).add(c).divideScalar(3);

    const normal = center.clone().normalize();

    a.sub(center);
    b.sub(center);
    c.sub(center);

    const geometry = new BufferGeometry();

    geometry.setAttribute(
      "position",
      new Float32BufferAttribute(
        [...a.toArray(), ...b.toArray(), ...c.toArray()],
        3,
      ),
    );

    geometry.computeVertexNormals();

    fragments.push({
      geometry,
      center,
      normal,
      seed: Math.sin(i * 12.9898),
    });
  }

  source.dispose();

  return fragments;
}

export default function FragmentedIdentity({
  quality,
  active = true,
  reducedMotion = false,
  influence = 0,
}) {
  const detail = quality?.name === "low" ? 0 : 1;

  const fragments = useMemo(() => createFragments(detail), [detail]);

  const refs = useRef([]);
  const timeRef = useRef(0);
  const amountRef = useRef(0);

  useFrame((_, delta) => {
    if (!active) return;

    const dt = Math.min(delta, 0.05);

    if (!reducedMotion) {
      timeRef.current += dt * 0.7;
    }

    amountRef.current = reducedMotion
      ? influence
      : MathUtils.damp(amountRef.current, influence, 5, dt);

    const amount = amountRef.current;

    fragments.forEach((fragment, index) => {
      const object = refs.current[index];

      if (!object) return;

      const distance = amount * (0.5 + Math.abs(fragment.seed) * 0.85);

      const wave = reducedMotion
        ? 0
        : Math.sin(timeRef.current + index * 0.7) * amount * 0.1;

      object.position.set(
        fragment.center.x + fragment.normal.x * (distance + wave),

        fragment.center.y + fragment.normal.y * (distance + wave),

        fragment.center.z + fragment.normal.z * (distance + wave),
      );

      object.rotation.set(
        amount * fragment.seed * 0.65,
        amount * Math.cos(index) * 0.8,
        amount * Math.sin(index) * 0.5,
      );

      object.scale.setScalar(1 - amount * 0.08);
    });
  });

  return (
    <group>
      {fragments.map((fragment, index) => (
        <mesh
          key={index}
          ref={(object) => {
            refs.current[index] = object;
          }}
          position={fragment.center}
          castShadow
        >
          <primitive object={fragment.geometry} attach="geometry" />

          {index % 5 === 0 ? (
            <SilverMaterial side={2} />
          ) : index % 3 === 0 ? (
            <PearlMaterial side={2} />
          ) : (
            <RibbonMaterial color={index % 2 === 0 ? "#2563eb" : "#004ac6"} />
          )}
        </mesh>
      ))}
    </group>
  );
}
