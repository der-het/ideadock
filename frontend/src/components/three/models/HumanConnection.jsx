import { useRef } from "react";

import { useFrame } from "@react-three/fiber";

import { MathUtils } from "three";

import {
  RibbonMaterial,
  SilverMaterial,
  SculptureGlass,
} from "../materials/SculptureMaterials";

const forms = [
  {
    position: [-0.65, 0.25, 0],
    rotation: [0.65, 0.35, 0.6],
    color: "#2563eb",
    material: "blue",
  },
  {
    position: [0.65, 0.25, 0],
    rotation: [-0.65, -0.35, -0.6],
    color: "#dbeafe",
    material: "silver",
  },
  {
    position: [0, -0.65, 0.2],
    rotation: [0.2, 1.1, 0],
    color: "#93c5fd",
    material: "glass",
  },
];

export default function HumanConnection({
  quality,
  active = true,
  reducedMotion = false,
  influence = 0,
}) {
  const refs = useRef([]);
  const timeRef = useRef(0);

  const segments = quality?.name === "low" ? 80 : 160;

  const radialSegments = quality?.name === "low" ? 12 : 24;

  useFrame((_, delta) => {
    if (!active) return;

    const dt = Math.min(delta, 0.05);

    if (!reducedMotion) {
      timeRef.current += dt * 0.5;
    }

    forms.forEach((form, index) => {
      const object = refs.current[index];

      if (!object) return;

      const amount = 1 + influence * 0.42;

      const floating = reducedMotion
        ? 0
        : Math.sin(timeRef.current + index * 2) * 0.09;

      const x = form.position[0] * amount;
      const y = form.position[1] * amount + floating;

      const z = form.position[2] * amount;

      object.position.x = reducedMotion
        ? x
        : MathUtils.damp(object.position.x, x, 5, dt);

      object.position.y = reducedMotion
        ? y
        : MathUtils.damp(object.position.y, y, 5, dt);

      object.position.z = reducedMotion
        ? z
        : MathUtils.damp(object.position.z, z, 5, dt);

      object.rotation.y =
        form.rotation[1] +
        (reducedMotion ? 0 : Math.sin(timeRef.current + index) * 0.2);
    });
  });

  return (
    <group>
      {forms.map((form, index) => (
        <mesh
          key={index}
          ref={(object) => {
            refs.current[index] = object;
          }}
          position={form.position}
          rotation={form.rotation}
          castShadow
        >
          <torusKnotGeometry
            args={[0.75, 0.17, segments, radialSegments, 2, 3]}
          />

          {form.material === "blue" && <RibbonMaterial color={form.color} />}

          {form.material === "silver" && <SilverMaterial color={form.color} />}

          {form.material === "glass" && (
            <SculptureGlass quality={quality} color={form.color} />
          )}
        </mesh>
      ))}
    </group>
  );
}
