'use client';

export default function Table() {
  return (
    <mesh position={[0, -0.1, 0]} receiveShadow>
      <cylinderGeometry args={[3, 3, 0.15, 64]} />
      <meshStandardMaterial color="#5c3a1e" roughness={0.8} metalness={0.1} />
    </mesh>
  );
}
