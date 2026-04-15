'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface FeedbackRingProps {
  active: boolean;
  position: [number, number, number];
}

export default function FeedbackRing({ active, position }: FeedbackRingProps) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (!ref.current) return;
    if (active) {
      ref.current.visible = true;
      ref.current.rotation.y += delta * 2;
      const scale = 1 + Math.sin(Date.now() * 0.005) * 0.15;
      ref.current.scale.setScalar(scale);
    } else {
      ref.current.visible = false;
    }
  });

  return (
    <mesh ref={ref} position={[position[0], 0.05, position[2]]} rotation={[-Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.5, 0.08, 16, 32]} />
      <meshStandardMaterial
        color="#22c55e"
        emissive="#22c55e"
        emissiveIntensity={0.8}
        transparent
        opacity={0.7}
      />
    </mesh>
  );
}
