'use client';

interface ChairProps {
  position: [number, number, number];
  rotation: [number, number, number];
}

export default function Chair({ position, rotation }: ChairProps) {
  return (
    <group position={position} rotation={rotation}>
      {/* Seat */}
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[0.5, 0.06, 0.5]} />
        <meshStandardMaterial color="#3d2510" roughness={0.9} />
      </mesh>
      {/* Back */}
      <mesh position={[0, 0.65, -0.22]} castShadow>
        <boxGeometry args={[0.5, 0.65, 0.06]} />
        <meshStandardMaterial color="#3d2510" roughness={0.9} />
      </mesh>
      {/* Legs */}
      {[
        [0.2, 0, 0.2],
        [-0.2, 0, 0.2],
        [0.2, 0, -0.2],
        [-0.2, 0, -0.2],
      ].map(([x, , z], i) => (
        <mesh key={i} position={[x, 0.15, z]} castShadow>
          <boxGeometry args={[0.05, 0.3, 0.05]} />
          <meshStandardMaterial color="#2a1a0a" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}
