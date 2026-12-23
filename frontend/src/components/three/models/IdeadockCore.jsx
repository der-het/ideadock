import { useLayoutEffect, useRef } from "react";

import { useFrame, useThree } from "@react-three/fiber";

import { MathUtils } from "three";

import { CORE_MODULES } from "./coreData";

import {
  InterfaceShell,
  DiscoveryLens,
  RecruitmentProcessor,
  VerificationShield,
  ConnectionNetwork,
  EnergyCore,
  CommunicationCircuitry,
  ModularTaskEngine,
  StructuralChassis,
} from "./CoreModules";

const components = {
  interface: InterfaceShell,
  discovery: DiscoveryLens,
  recruitment: RecruitmentProcessor,
  verification: VerificationShield,
  network: ConnectionNetwork,
  energy: EnergyCore,
  communication: CommunicationCircuitry,
  tasks: ModularTaskEngine,
  workspace: StructuralChassis,
};

const defaultPointer = {
  x: 0,
  y: 0,
};

const defaultRotation = {
  x: 0,
  y: 0,
  velocityX: 0,
  velocityY: 0,
};

export default function IdeadockCore({
  quality,
  active = true,
  reducedMotion = false,
  exploded = 0,
  autoRotate = true,
  rotationSpeed = 0.15,
  scale = 1,
  selectedId = null,
  hoveredId = null,
  dragging = false,
  pointerRef,
  rotationRef,
  onModuleClick,
  onModuleHover,
  onBackgroundClick,
}) {
  const rootRef = useRef(null);

  const moduleRefs = useRef({});

  const idleRotationRef = useRef(0);

  const localRotationRef = useRef({
    ...defaultRotation,
  });

  const invalidate = useThree((state) => state.invalidate);

  const aspect = useThree(
    (state) => state.size.width / Math.max(1, state.size.height),
  );

  function getModuleTarget(module) {
    const amount = MathUtils.clamp(exploded, 0, 1.3);

    const selected = selectedId === module.id;

    const hovered = hoveredId === module.id;

    const isolated = Boolean(selectedId) && !selected;

    let x = MathUtils.lerp(
      module.position[0],
      module.explodedPosition[0],
      amount,
    );

    let y = MathUtils.lerp(
      module.position[1],
      module.explodedPosition[1],
      amount,
    );

    let z = MathUtils.lerp(
      module.position[2],
      module.explodedPosition[2],
      amount,
    );

    let size = 1;

    if (selected) {
      x = 0;
      y = 0;
      z = 1.1;
      size = 1.3;
    } else if (isolated) {
      const index = CORE_MODULES.indexOf(module);

      x = index % 2 === 0 ? -2.2 : 2.2;

      y *= 0.8;

      z = -0.7;

      size = 0.48;
    } else if (hovered) {
      z += 0.2;
      size = 1.065;
    }

    return {
      x,
      y,
      z,
      size,
    };
  }

  function applyStaticPositions() {
    CORE_MODULES.forEach((module) => {
      const object = moduleRefs.current[module.id];

      if (!object) return;

      const target = getModuleTarget(module);

      object.position.set(target.x, target.y, target.z);

      object.scale.setScalar(target.size);
    });

    if (rootRef.current) {
      const rotation = rotationRef?.current || localRotationRef.current;

      rootRef.current.rotation.set(0.12 + rotation.x, -0.45 + rotation.y, 0);
    }
  }

  useLayoutEffect(() => {
    if (reducedMotion) {
      applyStaticPositions();
    }

    invalidate();
  }, [
    exploded,
    selectedId,
    hoveredId,
    reducedMotion,
    dragging,
    aspect,
    invalidate,
  ]);

  useFrame((_, delta) => {
    if (!active) return;

    const root = rootRef.current;

    if (!root) return;

    const dt = Math.min(delta, 0.05);

    const pointer = pointerRef?.current || defaultPointer;

    const rotation = rotationRef?.current || localRotationRef.current;

    if (!dragging && !reducedMotion) {
      rotation.y += rotation.velocityY * dt;

      rotation.x = MathUtils.clamp(
        rotation.x + rotation.velocityX * dt,
        -0.75,
        0.75,
      );

      rotation.velocityY *= Math.exp(-4 * dt);

      rotation.velocityX *= Math.exp(-4 * dt);
    }

    if (
      autoRotate &&
      !reducedMotion &&
      !dragging &&
      !selectedId &&
      !hoveredId
    ) {
      idleRotationRef.current += dt * rotationSpeed;
    }

    const targetX =
      0.12 + rotation.x + (reducedMotion || dragging ? 0 : pointer.y * 0.14);

    const targetY =
      -0.45 +
      rotation.y +
      idleRotationRef.current +
      (reducedMotion || dragging ? 0 : pointer.x * 0.28);

    root.rotation.x = reducedMotion
      ? targetX
      : MathUtils.damp(root.rotation.x, targetX, 7, dt);

    root.rotation.y = reducedMotion
      ? targetY
      : MathUtils.damp(root.rotation.y, targetY, 7, dt);

    const responsiveScale = MathUtils.clamp(aspect * 1.15, 0.55, 1);

    const expansionScale = MathUtils.lerp(1, 0.85, Math.min(exploded, 1));

    const targetScale = scale * responsiveScale * expansionScale;

    root.scale.setScalar(
      reducedMotion
        ? targetScale
        : MathUtils.damp(root.scale.x, targetScale, 5, dt),
    );

    CORE_MODULES.forEach((module) => {
      const object = moduleRefs.current[module.id];

      if (!object) return;

      const target = getModuleTarget(module);

      if (reducedMotion) {
        object.position.set(target.x, target.y, target.z);

        object.scale.setScalar(target.size);

        return;
      }

      object.position.x = MathUtils.damp(object.position.x, target.x, 5.5, dt);

      object.position.y = MathUtils.damp(object.position.y, target.y, 5.5, dt);

      object.position.z = MathUtils.damp(object.position.z, target.z, 5.5, dt);

      object.scale.setScalar(
        MathUtils.damp(object.scale.x, target.size, 7, dt),
      );
    });
  });

  return (
    <>
      <group ref={rootRef} scale={scale} rotation={[0.12, -0.45, 0]}>
        {CORE_MODULES.map((module) => {
          const Module = components[module.id];

          const highlighted =
            selectedId === module.id || hoveredId === module.id;

          return (
            <group
              key={module.id}
              name={module.id}
              ref={(object) => {
                if (object) {
                  moduleRefs.current[module.id] = object;
                } else {
                  delete moduleRefs.current[module.id];
                }
              }}
              position={module.position}
              onClick={(event) => {
                event.stopPropagation();

                if (!dragging) {
                  onModuleClick?.(module, event);
                }
              }}
              onPointerOver={(event) => {
                event.stopPropagation();

                if (!dragging) {
                  onModuleHover?.(module, event);
                }
              }}
              onPointerOut={(event) => {
                event.stopPropagation();

                onModuleHover?.(null, event);
              }}
            >
              <Module quality={quality} />

              {highlighted && (
                <pointLight
                  position={[0, 0.45, 0]}
                  color="#60a5fa"
                  intensity={2.5}
                  distance={2.5}
                  decay={2}
                />
              )}
            </group>
          );
        })}
      </group>

      <mesh
        position={[0, 0, -8]}
        onClick={(event) => {
          event.stopPropagation();

          onBackgroundClick?.();
        }}
      >
        <planeGeometry args={[100, 100]} />

        <meshBasicMaterial
          transparent
          opacity={0}
          depthWrite={false}
          colorWrite={false}
        />
      </mesh>
    </>
  );
}
