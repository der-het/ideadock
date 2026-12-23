import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

import { MathUtils } from "three";

import {
  RibbonMaterial,
  SilverMaterial,
  SculptureGlass,
  LuminousMaterial,
} from "../materials/SculptureMaterials";

export default function InfinitePotential({
  quality,
  active = true,
  reducedMotion = false,
  influence = 0,
}) {
  const outerRef = useRef(null);
  const innerRef = useRef(null);
  const energyRef = useRef(null);

  const timeRef = useRef(0);

  const segments = quality?.name === "low" ? 96 : 220;

  const radial = quality?.name === "low" ? 12 : 28;

  useFrame((_, delta) => {
    if (!active) return;

    const dt = Math.min(delta, 0.05);

    if (!reducedMotion) {
      timeRef.current += dt;
    }

    const time = timeRef.current;

    if (outerRef.current) {
      const target = 1 + influence * 0.12;

      outerRef.current.scale.setScalar(
        reducedMotion
          ? target
          : MathUtils.damp(outerRef.current.scale.x, target, 4, dt),
      );

      outerRef.current.rotation.z = reducedMotion
        ? 0
        : Math.sin(time * 0.3) * 0.18;
    }

    if (innerRef.current) {
      innerRef.current.rotation.y = reducedMotion ? 0 : time * -0.13;

      innerRef.current.rotation.x =
        Math.PI / 2 + (reducedMotion ? 0 : Math.sin(time * 0.4) * 0.15);
    }

    if (energyRef.current) {
      const pulse = reducedMotion ? 1 : 1 + Math.sin(time * 1.5) * 0.08;

      energyRef.current.scale.setScalar(pulse + influence * 0.15);
    }
  });

  return (
    <group>
      <mesh ref={outerRef} castShadow>
        <torusKnotGeometry args={[1.05, 0.25, segments, radial, 2, 3]} />

        <SilverMaterial />
      </mesh>

      <mesh ref={innerRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusKnotGeometry args={[0.75, 0.12, segments, radial, 2, 5]} />

        <RibbonMaterial color="#004ac6" />
      </mesh>

      <mesh ref={energyRef}>
        <sphereGeometry args={[0.36, 32, 24]} />

        <LuminousMaterial color="#60a5fa" intensity={1.3} />
      </mesh>

      <mesh>
        <sphereGeometry args={[0.48, 32, 24]} />

        <SculptureGlass quality={quality} color="#93c5fd" />
      </mesh>
    </group>
  );
}
