import { RoundedBox } from "@react-three/drei";

import {
  MetalMaterial,
  DarkMaterial,
  CircuitMaterial,
  EnergyMaterial,
} from "../materials/CoreMaterials";

export function MechanicalPlate({
  size = [2.5, 0.12, 2.5],
  position = [0, 0, 0],
  color = "#b8c5d6",
  radius = 0.06,
  children,
}) {
  return (
    <group position={position}>
      <RoundedBox
        args={size}
        radius={radius}
        smoothness={3}
        castShadow
        receiveShadow
      >
        <MetalMaterial color={color} />
      </RoundedBox>

      {children}
    </group>
  );
}

export function Bolt({ position = [0, 0, 0], size = 0.075 }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <cylinderGeometry args={[size, size, size * 0.55, 6]} />

        <MetalMaterial />
      </mesh>

      <mesh position={[0, size * 0.29, 0]}>
        <boxGeometry args={[size * 1.1, 0.006, size * 0.18]} />

        <DarkMaterial />
      </mesh>

      <mesh position={[0, size * 0.3, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[size * 1.1, 0.006, size * 0.18]} />

        <DarkMaterial />
      </mesh>
    </group>
  );
}

export function CornerBolts({ distance = 1.02, height = 0.1, size = 0.075 }) {
  const corners = [
    [-distance, height, -distance],
    [distance, height, -distance],
    [-distance, height, distance],
    [distance, height, distance],
  ];

  return corners.map((position, index) => (
    <Bolt key={index} position={position} size={size} />
  ));
}

export function OpticalRing({
  radius = 0.7,
  tube = 0.055,
  position = [0, 0, 0],
  color = "#b8c5d6",
  segments = 48,
  luminous = false,
}) {
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} castShadow>
      <torusGeometry args={[radius, tube, 10, segments]} />

      {luminous ? (
        <EnergyMaterial color={color} intensity={1.2} />
      ) : (
        <MetalMaterial color={color} />
      )}
    </mesh>
  );
}

export function CircuitChip({
  position = [0, 0, 0],
  size = 0.5,
  color = "#101d35",
  illuminated = false,
}) {
  const pinCount = 6;

  return (
    <group position={position}>
      <RoundedBox
        args={[size, 0.1, size]}
        radius={0.025}
        smoothness={2}
        castShadow
      >
        <DarkMaterial color={color} />
      </RoundedBox>

      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[size * 0.65, 0.025, size * 0.65]} />

        {illuminated ? (
          <EnergyMaterial color="#60a5fa" intensity={0.8} />
        ) : (
          <MetalMaterial />
        )}
      </mesh>

      {Array.from({
        length: pinCount,
      }).map((_, index) => {
        const offset = (index / (pinCount - 1) - 0.5) * size * 0.8;

        return (
          <group key={index}>
            {[-1, 1].map((side) => (
              <mesh key={side} position={[side * size * 0.57, -0.025, offset]}>
                <boxGeometry args={[size * 0.2, 0.035, 0.035]} />

                <MetalMaterial />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}

export function CircuitTrace({
  from = [0, 0],
  to = [1, 0],
  height = 0.075,
  width = 0.018,
  color = "#93c5fd",
  luminous = false,
}) {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];

  const length = Math.sqrt(dx * dx + dz * dz);

  const rotation = -Math.atan2(dz, dx);

  return (
    <mesh
      position={[(from[0] + to[0]) / 2, height, (from[1] + to[1]) / 2]}
      rotation={[0, rotation, 0]}
    >
      <boxGeometry args={[length, 0.008, width]} />

      {luminous ? (
        <EnergyMaterial color={color} intensity={0.7} />
      ) : (
        <MetalMaterial color={color} roughness={0.4} />
      )}
    </mesh>
  );
}

export function CircuitBoard({ size = 2.3, color = "#123b80", children }) {
  return (
    <group>
      <RoundedBox
        args={[size, 0.12, size]}
        radius={0.035}
        smoothness={2}
        castShadow
        receiveShadow
      >
        <CircuitMaterial color={color} />
      </RoundedBox>

      <CornerBolts distance={size / 2 - 0.15} height={0.085} size={0.045} />

      {children}
    </group>
  );
}

export function CoolingFins({
  position = [0, 0, 0],
  count = 8,
  width = 0.85,
  length = 0.65,
  height = 0.15,
}) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[width, 0.06, length]} />

        <MetalMaterial />
      </mesh>

      {Array.from({
        length: count,
      }).map((_, index) => (
        <mesh
          key={index}
          position={[
            -width / 2 + ((index + 0.5) * width) / count,
            height / 2 + 0.03,
            0,
          ]}
          castShadow
        >
          <boxGeometry args={[(width / count) * 0.4, height, length]} />

          <MetalMaterial roughness={0.32} />
        </mesh>
      ))}
    </group>
  );
}

export function Connector({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  width = 0.5,
}) {
  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[width, 0.12, 0.2]} radius={0.025} smoothness={2}>
        <DarkMaterial />
      </RoundedBox>

      {Array.from({
        length: 5,
      }).map((_, index) => (
        <mesh
          key={index}
          position={[-width * 0.35 + index * width * 0.175, 0.025, 0.105]}
        >
          <boxGeometry args={[width * 0.09, 0.035, 0.02]} />

          <MetalMaterial color="#93c5fd" />
        </mesh>
      ))}
    </group>
  );
}
