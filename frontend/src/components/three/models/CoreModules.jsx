import { RoundedBox } from "@react-three/drei";

import {
  MetalMaterial,
  BlueMetalMaterial,
  GlassMaterial,
  DarkMaterial,
  EnergyMaterial,
} from "../materials/CoreMaterials";

import {
  MechanicalPlate,
  CornerBolts,
  OpticalRing,
  CircuitChip,
  CircuitTrace,
  CircuitBoard,
  CoolingFins,
  Connector,
} from "./CorePrimitives";

export function InterfaceShell({ quality }) {
  return (
    <group>
      <RoundedBox
        args={[2.65, 0.16, 2.65]}
        radius={0.075}
        smoothness={4}
        renderOrder={5}
      >
        <GlassMaterial quality={quality} />
      </RoundedBox>

      {[-1, 1].map((side) => (
        <group key={side}>
          <RoundedBox
            args={[2.65, 0.1, 0.12]}
            radius={0.035}
            smoothness={2}
            position={[0, 0, side * 1.27]}
          >
            <MetalMaterial />
          </RoundedBox>

          <RoundedBox
            args={[0.12, 0.1, 2.45]}
            radius={0.035}
            smoothness={2}
            position={[side * 1.27, 0, 0]}
          >
            <MetalMaterial />
          </RoundedBox>
        </group>
      ))}

      <CornerBolts distance={1.16} height={0.1} size={0.065} />

      <OpticalRing
        radius={0.83}
        tube={0.018}
        position={[0, 0.1, 0]}
        color="#93c5fd"
        luminous
      />

      <mesh position={[0, 0.09, 1.1]}>
        <boxGeometry args={[0.55, 0.018, 0.035]} />

        <EnergyMaterial color="#60a5fa" />
      </mesh>
    </group>
  );
}

export function DiscoveryLens({ quality }) {
  const segments = quality?.segments || 48;

  return (
    <group>
      <MechanicalPlate size={[2.3, 0.1, 2.3]} color="#94a3b8" />

      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.87, 0.94, 0.23, segments]} />

        <DarkMaterial />
      </mesh>

      {[0.9, 0.76, 0.61].map((radius, index) => (
        <OpticalRing
          key={index}
          radius={radius}
          tube={0.055}
          position={[0, 0.24 + index * 0.035, 0]}
          segments={segments}
          color={index === 1 ? "#2563eb" : "#b8c5d6"}
        />
      ))}

      <mesh position={[0, 0.24, 0]} scale={[1, 0.22, 1]} renderOrder={3}>
        <sphereGeometry args={[0.59, segments, Math.max(16, segments / 2)]} />

        <GlassMaterial quality={quality} color="#60a5fa" />
      </mesh>

      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.025, segments]} />

        <EnergyMaterial color="#2563eb" intensity={0.7} />
      </mesh>

      <CornerBolts distance={1} height={0.075} />
    </group>
  );
}

export function RecruitmentProcessor() {
  return (
    <CircuitBoard>
      <CircuitChip position={[0, 0.13, 0]} size={0.8} illuminated />

      {[-1, 1].map((side) => (
        <group key={side}>
          <CircuitChip position={[side * 0.75, 0.12, 0]} size={0.34} />

          <CoolingFins
            position={[side * 0.62, 0.1, -0.72]}
            width={0.55}
            length={0.38}
            height={0.12}
            count={5}
          />

          {Array.from({
            length: 5,
          }).map((_, index) => (
            <CircuitTrace
              key={index}
              from={[side * 0.42, -0.25 + index * 0.12]}
              to={[side * 0.95, -0.25 + index * 0.12]}
              luminous={index % 2 === 0}
            />
          ))}
        </group>
      ))}

      <Connector position={[0, 0.1, 1.04]} width={0.8} />
    </CircuitBoard>
  );
}

export function VerificationShield({ quality }) {
  return (
    <group>
      <MechanicalPlate size={[2.45, 0.1, 2.45]} color="#cbd5e1" />

      <RoundedBox
        args={[1.5, 0.13, 1.5]}
        radius={0.12}
        smoothness={4}
        position={[0, 0.12, 0]}
      >
        <BlueMetalMaterial />
      </RoundedBox>

      <RoundedBox
        args={[1.15, 0.07, 1.15]}
        radius={0.08}
        smoothness={3}
        position={[0, 0.22, 0]}
        renderOrder={4}
      >
        <GlassMaterial quality={quality} color="#bfdbfe" />
      </RoundedBox>

      <CircuitTrace
        from={[-0.35, 0]}
        to={[-0.08, 0.25]}
        height={0.28}
        width={0.085}
        color="#ffffff"
        luminous
      />

      <CircuitTrace
        from={[-0.08, 0.25]}
        to={[0.4, -0.3]}
        height={0.28}
        width={0.085}
        color="#ffffff"
        luminous
      />

      <CornerBolts distance={1.05} height={0.075} />
    </group>
  );
}

export function ConnectionNetwork({ quality }) {
  const segments = quality?.segments || 48;

  const nodes = Array.from({ length: 8 }, (_, index) => {
    const angle = (index * Math.PI) / 4;

    return [Math.cos(angle) * 0.88, Math.sin(angle) * 0.88];
  });

  return (
    <group>
      <MechanicalPlate size={[2.3, 0.08, 2.3]} color="#64748b" />

      <OpticalRing
        radius={0.88}
        tube={0.045}
        position={[0, 0.1, 0]}
        segments={segments}
        color="#60a5fa"
        luminous
      />

      {nodes.map(([x, z], index) => (
        <group key={index}>
          <CircuitTrace
            from={[0, 0]}
            to={[x, z]}
            height={0.09}
            width={0.035}
            luminous
          />

          <mesh position={[x, 0.13, z]} castShadow>
            <sphereGeometry args={[0.115, 16, 12]} />

            <BlueMetalMaterial />
          </mesh>

          <mesh position={[x, 0.23, z]}>
            <sphereGeometry args={[0.04, 12, 8]} />

            <EnergyMaterial color="#bfdbfe" />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.3, 0.34, 0.16, segments]} />

        <MetalMaterial />
      </mesh>

      <mesh position={[0, 0.24, 0]}>
        <sphereGeometry args={[0.18, 24, 16]} />

        <EnergyMaterial color="#60a5fa" intensity={1.4} />
      </mesh>
    </group>
  );
}

export function EnergyCore({ quality }) {
  const segments = quality?.segments || 48;

  return (
    <group>
      <OpticalRing radius={0.85} tube={0.075} segments={segments} />

      <OpticalRing
        radius={0.69}
        tube={0.035}
        color="#60a5fa"
        segments={segments}
        luminous
      />

      <mesh scale={[1, 0.7, 1]}>
        <icosahedronGeometry args={[0.4, quality?.name === "low" ? 1 : 2]} />

        <EnergyMaterial color="#60a5fa" intensity={1.7} />
      </mesh>

      <mesh rotation={[0.6, 0.4, 0]} scale={[1, 0.5, 1]} renderOrder={4}>
        <sphereGeometry args={[0.53, segments, 24]} />

        <GlassMaterial quality={quality} color="#93c5fd" />
      </mesh>

      {Array.from({
        length: 4,
      }).map((_, index) => {
        const angle = (index * Math.PI) / 2;

        return (
          <group key={index} rotation={[0, angle, 0]}>
            <mesh position={[0.73, 0, 0]}>
              <boxGeometry args={[0.3, 0.13, 0.14]} />

              <MetalMaterial />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export function CommunicationCircuitry() {
  return (
    <CircuitBoard color="#102e60">
      {[-1, 1].map((side) => (
        <group key={side}>
          <CircuitChip
            position={[side * 0.55, 0.13, 0]}
            size={0.6}
            illuminated
          />

          {Array.from({
            length: 6,
          }).map((_, index) => (
            <group key={index}>
              <CircuitTrace
                from={[side * 0.55, -0.35]}
                to={[side * (0.2 + index * 0.12), -0.75]}
                luminous={index % 2 === 0}
              />

              <CircuitTrace
                from={[side * (0.2 + index * 0.12), -0.75]}
                to={[side * (0.2 + index * 0.12), -1]}
              />
            </group>
          ))}

          <Connector position={[side * 0.55, 0.1, 0.95]} />
        </group>
      ))}

      <OpticalRing
        radius={0.22}
        tube={0.025}
        position={[0, 0.1, 0]}
        color="#93c5fd"
        luminous
      />
    </CircuitBoard>
  );
}

export function ModularTaskEngine() {
  return (
    <group>
      <MechanicalPlate size={[2.45, 0.1, 2.45]} color="#94a3b8" />

      {[-1, 1].flatMap((x) =>
        [-1, 1].map((z) => (
          <group key={`${x}-${z}`} position={[x * 0.58, 0.12, z * 0.58]}>
            <RoundedBox
              args={[0.92, 0.2, 0.92]}
              radius={0.055}
              smoothness={3}
              castShadow
            >
              <BlueMetalMaterial color={x === z ? "#2563eb" : "#004ac6"} />
            </RoundedBox>

            <CoolingFins
              position={[0, 0.13, 0]}
              width={0.65}
              length={0.55}
              height={0.075}
              count={6}
            />

            <mesh position={[0, 0.105, 0.36]}>
              <boxGeometry args={[0.5, 0.018, 0.035]} />

              <EnergyMaterial color="#93c5fd" />
            </mesh>
          </group>
        )),
      )}

      <CornerBolts distance={1.08} height={0.075} />
    </group>
  );
}

export function StructuralChassis() {
  return (
    <group>
      <MechanicalPlate size={[2.75, 0.2, 2.75]} color="#64748b" />

      <MechanicalPlate
        size={[2.5, 0.08, 2.5]}
        position={[0, 0.13, 0]}
        color="#cbd5e1"
      />

      {[-1, 1].map((side) => (
        <group key={side}>
          <RoundedBox
            args={[2.5, 0.14, 0.16]}
            radius={0.035}
            smoothness={2}
            position={[0, 0.17, side * 1.15]}
          >
            <DarkMaterial />
          </RoundedBox>

          <RoundedBox
            args={[0.16, 0.14, 2.15]}
            radius={0.035}
            smoothness={2}
            position={[side * 1.15, 0.17, 0]}
          >
            <DarkMaterial />
          </RoundedBox>

          {[-1, 1].map((z) => (
            <mesh key={z} position={[side * 1.04, -0.17, z * 1.04]}>
              <cylinderGeometry args={[0.17, 0.19, 0.14, 16]} />

              <DarkMaterial />
            </mesh>
          ))}
        </group>
      ))}

      <CornerBolts distance={1.15} height={0.26} size={0.085} />

      <Connector position={[0, 0.03, 1.36]} width={0.9} />

      <mesh position={[0, 0.02, -1.38]}>
        <boxGeometry args={[1.1, 0.055, 0.02]} />

        <EnergyMaterial color="#60a5fa" intensity={0.8} />
      </mesh>
    </group>
  );
}
