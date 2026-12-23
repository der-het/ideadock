export function RibbonMaterial({ color = "#2563eb", ...props }) {
  return (
    <meshPhysicalMaterial
      color={color}
      metalness={0.78}
      roughness={0.2}
      clearcoat={1}
      clearcoatRoughness={0.1}
      envMapIntensity={1.6}
      side={2}
      {...props}
    />
  );
}

export function SilverMaterial({ color = "#dbeafe", ...props }) {
  return (
    <meshPhysicalMaterial
      color={color}
      metalness={0.95}
      roughness={0.19}
      clearcoat={1}
      envMapIntensity={1.8}
      {...props}
    />
  );
}

export function PearlMaterial({ color = "#f4f7fc", ...props }) {
  return (
    <meshPhysicalMaterial
      color={color}
      metalness={0.3}
      roughness={0.24}
      iridescence={0.65}
      iridescenceIOR={1.3}
      iridescenceThicknessRange={[100, 400]}
      clearcoat={1}
      envMapIntensity={1.3}
      {...props}
    />
  );
}

export function SculptureGlass({ quality, color = "#93c5fd", ...props }) {
  const low = quality?.name === "low";

  return (
    <meshPhysicalMaterial
      color={color}
      metalness={0.1}
      roughness={0.13}
      transmission={low ? 0 : 0.85}
      thickness={0.35}
      ior={1.45}
      transparent={low}
      opacity={low ? 0.5 : 1}
      depthWrite={!low}
      clearcoat={1}
      envMapIntensity={1.5}
      {...props}
    />
  );
}

export function LuminousMaterial({
  color = "#60a5fa",
  intensity = 0.8,
  ...props
}) {
  return (
    <meshStandardMaterial
      color={color}
      emissive={color}
      emissiveIntensity={intensity}
      metalness={0.3}
      roughness={0.25}
      {...props}
    />
  );
}
