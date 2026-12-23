import { useRef, useState, useEffect } from "react";

import { useFrame, useThree } from "@react-three/fiber";

import { RigidBody, CuboidCollider } from "@react-three/rapier";

import { RoundedBox, Text } from "@react-three/drei";

import { Vector3, Plane, MathUtils } from "three";

import { PHYSICS_SETTINGS } from "./physicsData";

export default function PhysicsObject({
  data,
  active = true,
  quality,
  interactionRef,
  onHover,
  onSelect,
}) {
  const bodyRef = useRef(null);
  const visualRef = useRef(null);

  const [hovered, setHovered] = useState(false);

  const [dragging, setDragging] = useState(false);

  const gestureRef = useRef(null);

  const camera = useThree((state) => state.camera);

  const [width, height, depth] = data.size;

  const low = quality?.name === "low";

  function markInteraction() {
    interactionRef.current.lastInteraction = performance.now();
  }

  function finishDrag(event, cancelled = false) {
    const gesture = gestureRef.current;
    const body = bodyRef.current;

    if (!gesture) return;

    gestureRef.current = null;

    setDragging(false);

    interactionRef.current.draggingId = null;

    if (body && gesture.moved) {
      body.setBodyType(0, true);

      const velocity = cancelled ? new Vector3() : gesture.velocity.clone();

      velocity.clampLength(0, PHYSICS_SETTINGS.maxThrowSpeed);

      body.setLinvel(
        {
          x: velocity.x,
          y: velocity.y,
          z: velocity.z,
        },
        true,
      );

      body.setAngvel(
        {
          x: velocity.y * 0.18,
          y: velocity.x * 0.18,
          z: velocity.x * -0.22,
        },
        true,
      );
    }

    if (!cancelled && !gesture.moved) {
      onSelect?.(data);
    }

    try {
      if (gesture.target?.hasPointerCapture?.(gesture.pointerId)) {
        gesture.target.releasePointerCapture(gesture.pointerId);
      }
    } catch {
      // Pointer capture may already be released.
    }

    markInteraction();
  }

  useEffect(() => {
    if (!active) {
      finishDrag(null, true);
      setHovered(false);
    }
  }, [active]);

  useEffect(() => {
    function cancel() {
      finishDrag(null, true);
    }

    window.addEventListener("blur", cancel);

    return () => {
      window.removeEventListener("blur", cancel);

      if (interactionRef.current.draggingId === data.id) {
        interactionRef.current.draggingId = null;
      }
    };
  }, []);

  function handlePointerDown(event) {
    if (!active || event.button !== 0 || interactionRef.current.draggingId) {
      return;
    }

    event.stopPropagation();

    const body = bodyRef.current;

    if (!body) return;

    const translation = body.translation();

    const center = new Vector3(translation.x, translation.y, translation.z);

    const normal = camera.getWorldDirection(new Vector3());

    const plane = new Plane().setFromNormalAndCoplanarPoint(
      normal,
      event.point,
    );

    gestureRef.current = {
      pointerId: event.pointerId,
      target: event.target,
      plane,
      offset: center.clone().sub(event.point),
      startX: event.clientX,
      startY: event.clientY,
      lastPosition: center.clone(),
      lastTime: performance.now(),
      velocity: new Vector3(),
      moved: false,
    };

    interactionRef.current.draggingId = data.id;

    try {
      event.target.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is not available.
    }

    markInteraction();
  }

  function handlePointerMove(event) {
    const gesture = gestureRef.current;
    const body = bodyRef.current;

    if (!gesture || !body || gesture.pointerId !== event.pointerId) {
      return;
    }

    event.stopPropagation();

    if (!gesture.moved) {
      const distance = Math.hypot(
        event.clientX - gesture.startX,
        event.clientY - gesture.startY,
      );

      if (distance < 6) return;

      gesture.moved = true;

      setDragging(true);

      // Rapier KinematicPositionBased body.
      body.setBodyType(2, true);

      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    }

    const point = new Vector3();

    if (!event.ray.intersectPlane(gesture.plane, point)) {
      return;
    }

    point.add(gesture.offset);

    const bounds = PHYSICS_SETTINGS.bounds;

    point.x = MathUtils.clamp(
      point.x,
      -bounds.x + width / 2,
      bounds.x - width / 2,
    );

    point.y = MathUtils.clamp(
      point.y,
      height / 2 + 0.15,
      bounds.y - height / 2,
    );

    point.z = MathUtils.clamp(
      point.z,
      -bounds.z + depth / 2,
      bounds.z - depth / 2,
    );

    const now = performance.now();

    const dt = Math.max((now - gesture.lastTime) / 1000, 0.008);

    const velocity = point.clone().sub(gesture.lastPosition).divideScalar(dt);

    gesture.velocity.lerp(velocity, 0.45);

    gesture.lastPosition.copy(point);
    gesture.lastTime = now;

    body.setNextKinematicTranslation({
      x: point.x,
      y: point.y,
      z: point.z,
    });

    markInteraction();
  }

  useFrame((_, delta) => {
    if (!active) return;

    const body = bodyRef.current;

    if (!body) return;

    const dt = Math.min(delta, 0.05);

    if (visualRef.current) {
      const target = dragging ? 1.06 : hovered ? 1.035 : 1;

      visualRef.current.scale.setScalar(
        MathUtils.damp(visualRef.current.scale.x, target, 8, dt),
      );
    }

    if (gestureRef.current || interactionRef.current.draggingId) {
      return;
    }

    const idleTime = performance.now() - interactionRef.current.lastInteraction;

    if (idleTime > PHYSICS_SETTINGS.recoveryDelay) {
      const position = body.translation();
      const velocity = body.linvel();

      const strength = PHYSICS_SETTINGS.recoveryStrength;

      const mass = body.mass();

      const fx = (data.position[0] - position.x) * strength - velocity.x * 4;

      const fy =
        (data.position[1] - position.y) * strength -
        velocity.y * 4 -
        PHYSICS_SETTINGS.gravity[1];

      const fz = (data.position[2] - position.z) * strength - velocity.z * 4;

      body.applyImpulse(
        {
          x: fx * mass * dt,
          y: fy * mass * dt,
          z: fz * mass * dt,
        },
        true,
      );

      const rotation = body.rotation();

      body.applyTorqueImpulse(
        {
          x: -rotation.x * dt * 3,
          y: -rotation.y * dt * 3,
          z: -rotation.z * dt * 3,
        },
        true,
      );
    }
  });

  return (
    <RigidBody
      ref={bodyRef}
      position={data.position}
      rotation={data.rotation}
      colliders={false}
      linearDamping={PHYSICS_SETTINGS.linearDamping}
      angularDamping={PHYSICS_SETTINGS.angularDamping}
      restitution={PHYSICS_SETTINGS.restitution}
      friction={PHYSICS_SETTINGS.friction}
      ccd
    >
      <CuboidCollider
        args={[width / 2, height / 2, depth / 2]}
        mass={data.mass}
      />

      <group
        ref={visualRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(event) => {
          event.stopPropagation();

          const gesture = gestureRef.current;

          if (gesture && performance.now() - gesture.lastTime > 100) {
            gesture.velocity.set(0, 0, 0);
          }

          finishDrag(event);
        }}
        onPointerCancel={(event) => finishDrag(event, true)}
        onLostPointerCapture={(event) => finishDrag(event, true)}
        onPointerOver={(event) => {
          event.stopPropagation();

          setHovered(true);

          onHover?.(data);

          if (!gestureRef.current && !interactionRef.current.draggingId) {
            markInteraction();

            bodyRef.current?.applyImpulse({ x: 0, y: 0.3, z: 0 }, true);
          }
        }}
        onPointerOut={() => {
          setHovered(false);
          onHover?.(null);
        }}
      >
        <RoundedBox
          args={data.size}
          radius={0.12}
          smoothness={low ? 2 : 4}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color={data.color}
            metalness={0.28}
            roughness={0.24}
            clearcoat={1}
            clearcoatRoughness={0.15}
            emissive={data.color}
            emissiveIntensity={hovered || dragging ? 0.18 : 0.02}
          />
        </RoundedBox>

        <Text
          position={[0, 0, depth / 2 + 0.015]}
          fontSize={Math.min(0.19, (width - 0.22) / (data.label.length * 0.55))}
          maxWidth={width - 0.2}
          color={data.textColor}
          anchorX="center"
          anchorY="middle"
        >
          {data.label}
        </Text>
      </group>
    </RigidBody>
  );
}
