import { useRef, useEffect } from "react";

import {
  Physics,
  RigidBody,
  CuboidCollider,
  useRapier,
} from "@react-three/rapier";

import { useThree } from "@react-three/fiber";

import { RoundedBox, Text } from "@react-three/drei";

import PhysicsObject from "./PhysicsObject";

import { PHYSICS_OBJECTS, PHYSICS_SETTINGS } from "./physicsData";

function PhysicsBoundaries() {
  const { x, y, z } = PHYSICS_SETTINGS.bounds;

  return (
    <RigidBody type="fixed" colliders={false} restitution={0.4} friction={0.7}>
      {/* Floor */}
      <CuboidCollider args={[x, 0.15, z]} position={[0, -0.15, 0]} />

      {/* Left boundary */}
      <CuboidCollider args={[0.15, y / 2, z]} position={[-x, y / 2, 0]} />

      {/* Right boundary */}
      <CuboidCollider args={[0.15, y / 2, z]} position={[x, y / 2, 0]} />

      {/* Back boundary */}
      <CuboidCollider args={[x, y / 2, 0.15]} position={[0, y / 2, -z]} />

      {/* Front boundary */}
      <CuboidCollider args={[x, y / 2, 0.15]} position={[0, y / 2, z]} />

      {/* Ceiling */}
      <CuboidCollider args={[x, 0.15, z]} position={[0, y, 0]} />

      <mesh position={[0, -0.2, 0]} receiveShadow>
        <boxGeometry args={[x * 2, 0.18, z * 2]} />

        <meshStandardMaterial
          color="#dbeafe"
          metalness={0.1}
          roughness={0.65}
        />
      </mesh>
    </RigidBody>
  );
}

function ScatterController({ scatterSignal, interactionRef, active }) {
  const { world } = useRapier();

  const previousSignal = useRef(scatterSignal);

  useEffect(() => {
    if (!active || scatterSignal === previousSignal.current) {
      return;
    }

    previousSignal.current = scatterSignal;

    interactionRef.current.lastInteraction = performance.now();

    world.forEachRigidBody((body) => {
      if (!body.isDynamic()) return;

      const position = body.translation();

      const direction = position.x >= 0 ? 1 : -1;

      body.applyImpulse(
        {
          x: direction * (0.7 + Math.random() * 1.3),

          y: 1.8 + Math.random() * 1.4,

          z: (Math.random() - 0.5) * 2,
        },
        true,
      );

      body.applyTorqueImpulse(
        {
          x: (Math.random() - 0.5) * 0.6,
          y: (Math.random() - 0.5) * 0.6,
          z: (Math.random() - 0.5) * 0.6,
        },
        true,
      );
    });
  }, [scatterSignal, active, world, interactionRef]);

  return null;
}

function PlaygroundCamera() {
  const camera = useThree((state) => state.camera);

  const size = useThree((state) => state.size);

  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);

    const distance = Math.max(1, 1.35 / aspect);

    camera.position.set(0, 5.8, 12.5 * distance);

    camera.lookAt(0, 2.8, 0);

    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  return null;
}

function StaticPhysicsObjects({ quality }) {
  return (
    <group>
      {PHYSICS_OBJECTS.map((data) => (
        <group key={data.id} position={data.position} rotation={data.rotation}>
          <RoundedBox
            args={data.size}
            radius={0.12}
            smoothness={quality?.name === "low" ? 2 : 4}
          >
            <meshPhysicalMaterial
              color={data.color}
              metalness={0.2}
              roughness={0.3}
              clearcoat={1}
            />
          </RoundedBox>

          <Text
            position={[0, 0, data.size[2] / 2 + 0.015]}
            fontSize={0.17}
            color={data.textColor}
            maxWidth={data.size[0] - 0.2}
            anchorX="center"
            anchorY="middle"
          >
            {data.label}
          </Text>
        </group>
      ))}
    </group>
  );
}

export default function PhysicsWorld({
  quality,
  active = true,
  reducedMotion = false,
  scatterSignal = 0,
  onHover,
  onSelect,
}) {
  const interactionRef = useRef({
    lastInteraction: performance.now(),
    draggingId: null,
  });

  return (
    <>
      <PlaygroundCamera />

      {reducedMotion ? (
        <StaticPhysicsObjects quality={quality} />
      ) : (
        <Physics
          gravity={PHYSICS_SETTINGS.gravity}
          paused={!active}
          timeStep={1 / 60}
          interpolate
        >
          <PhysicsBoundaries />

          <ScatterController
            scatterSignal={scatterSignal}
            interactionRef={interactionRef}
            active={active}
          />

          {PHYSICS_OBJECTS.map((data) => (
            <PhysicsObject
              key={data.id}
              data={data}
              quality={quality}
              active={active}
              interactionRef={interactionRef}
              onHover={onHover}
              onSelect={onSelect}
            />
          ))}
        </Physics>
      )}
    </>
  );
}
