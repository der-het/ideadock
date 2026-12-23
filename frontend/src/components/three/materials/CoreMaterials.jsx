export function MetalMaterial({
  color = "#b8c5d6",
  roughness = 0.24,
  ...props
}) {
  return (
    <meshStandardMaterial
      color={color}
      metalness={0.92}
      roughness={roughness}
      envMapIntensity={1.5}
      {...props}
    />
  );
}

export function BlueMetalMaterial({ color = "#2563eb", ...props }) {
  return (
    <meshPhysicalMaterial
      color={color}
      metalness={0.7}
      roughness={0.22}
      clearcoat={1}
      clearcoatRoughness={0.12}
      envMapIntensity={1.4}
      {...props}
    />
  );
}

export function GlassMaterial({
  quality,
  color = "#93c5fd",
  opacity = 0.3,
  ...props
}) {
  const lowQuality = quality?.name === "low";

  return (
    <meshPhysicalMaterial
      color={color}
      metalness={0.08}
      roughness={0.12}
      transmission={lowQuality ? 0 : 0.75}
      thickness={0.15}
      ior={1.45}
      transparent
      opacity={lowQuality ? opacity : 1}
      depthWrite={false}
      clearcoat={1}
      envMapIntensity={1.5}
      {...props}
    />
  );
}

export function CircuitMaterial({ color = "#123b80", ...props }) {
  return (
    <meshStandardMaterial
      color={color}
      metalness={0.35}
      roughness={0.55}
      {...props}
    />
  );
}

export function DarkMaterial({ color = "#101d35", ...props }) {
  return (
    <meshStandardMaterial
      color={color}
      metalness={0.65}
      roughness={0.35}
      {...props}
    />
  );
}

export function EnergyMaterial({
  color = "#60a5fa",
  intensity = 1.5,
  ...props
}) {
  return (
    <meshStandardMaterial
      color={color}
      emissive={color}
      emissiveIntensity={intensity}
      metalness={0.25}
      roughness={0.2}
      {...props}
    />
  );
}
