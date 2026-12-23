import { useRef, useEffect } from "react";

import { useFrame, useThree } from "@react-three/fiber";

import { MathUtils } from "three";

import LivingRibbon from "./LivingRibbon";
import HumanConnection from "./HumanConnection";
import FragmentedIdentity from "./FragmentedIdentity";
import InfinitePotential from "./InfinitePotential";

const models = {
  ribbon: LivingRibbon,
  connection: HumanConnection,
  fragments: FragmentedIdentity,
  infinity: InfinitePotential,
};

const neutralPointer = {
  x: 0,
  y: 0,
};

export default function SculptureModel({
  variant = "ribbon",
  quality,
  active = true,
  reducedMotion = false,
  influence = 0,
  pointerRef,
  rotationRef,
  dragging = false,
  autoRotate = true,
  scale = 1,
  color = "#2563eb",
}) {
  const rootRef = useRef(null);
  const idleRotationRef = useRef(0);

  const localRotation = useRef({
    x: 0,
    y: 0,
    velocityX: 0,
    velocityY: 0,
  });

  const invalidate = useThree((state) => state.invalidate);

  const aspect = useThree(
    (state) => state.size.width / Math.max(1, state.size.height),
  );

  const Model = models[variant] || LivingRibbon;

  const amount = MathUtils.clamp(influence, 0, 1);

  useEffect(() => {
    invalidate();
  }, [variant, influence, reducedMotion, dragging, scale, aspect, invalidate]);

  useFrame((_, delta) => {
    if (!active || !rootRef.current) return;

    const root = rootRef.current;
    const dt = Math.min(delta, 0.05);

    const pointer = pointerRef?.current || neutralPointer;

    const rotation = rotationRef?.current || localRotation.current;

    if (!dragging && !reducedMotion) {
      rotation.y += rotation.velocityY * dt;

      rotation.x = MathUtils.clamp(
        rotation.x + rotation.velocityX * dt,
        -0.75,
        0.75,
      );

      rotation.velocityX *= Math.exp(-4 * dt);
      rotation.velocityY *= Math.exp(-4 * dt);

      if (autoRotate) {
        idleRotationRef.current += dt * 0.12;
      }
    }

    const targetX = rotation.x + (reducedMotion ? 0 : pointer.y * 0.2);

    const targetY =
      rotation.y +
      idleRotationRef.current +
      (reducedMotion ? 0 : pointer.x * 0.35);

    const responsiveScale = MathUtils.clamp(aspect * 1.25, 0.5, 1);

    const targetScale = scale * responsiveScale * (1 - amount * 0.1);

    if (reducedMotion) {
      root.rotation.x = targetX;
      root.rotation.y = targetY;
      root.scale.setScalar(targetScale);
      return;
    }

    root.rotation.x = MathUtils.damp(root.rotation.x, targetX, 6, dt);

    root.rotation.y = MathUtils.damp(root.rotation.y, targetY, 6, dt);

    root.scale.setScalar(MathUtils.damp(root.scale.x, targetScale, 5, dt));
  });

  return (
    <group ref={rootRef} scale={scale}>
      <Model
        key={variant}
        quality={quality}
        active={active}
        reducedMotion={reducedMotion}
        influence={amount}
        color={color}
      />
    </group>
  );
}
