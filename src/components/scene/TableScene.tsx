'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useGameStore } from '@/lib/store';
import Table from './Table';
import Chair from './Chair';
import PlayerAvatar from './PlayerAvatar';

const TABLE_RADIUS = 3.5;
const CHAIR_RADIUS = 4.2;

function getSeatPosition(seatIndex: number, radius: number): [number, number, number] {
  const angle = (seatIndex / 8) * Math.PI * 2 - Math.PI / 2;
  return [Math.cos(angle) * radius, 0, Math.sin(angle) * radius];
}

function getSeatRotation(seatIndex: number): [number, number, number] {
  const angle = (seatIndex / 8) * Math.PI * 2 - Math.PI / 2;
  return [0, -angle + Math.PI, 0];
}

function Scene() {
  const players = useGameStore((s) => s.players);
  const myPlayerId = useGameStore((s) => s.myPlayerId);
  const roundWinnerId = useGameStore((s) => s.roundWinnerId);
  const gamePhase = useGameStore((s) => s.gamePhase);

  const showWinner = gamePhase === 'round_end';

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 10, 5]} intensity={0.8} castShadow />
      <directionalLight position={[-5, 8, -5]} intensity={0.3} />

      {/* Floor */}
      <mesh position={[0, -0.2, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#1a1025" roughness={1} />
      </mesh>

      <Table />

      {/* 8 chairs */}
      {Array.from({ length: 8 }, (_, i) => (
        <Chair
          key={i}
          position={getSeatPosition(i, CHAIR_RADIUS)}
          rotation={getSeatRotation(i)}
        />
      ))}

      {/* Player avatars */}
      {players.map((p) => (
        <PlayerAvatar
          key={p.id}
          nickname={p.nickname}
          seatIndex={p.seatIndex}
          score={p.score}
          isMe={p.id === myPlayerId}
          isWinner={showWinner && p.id === roundWinnerId}
          position={getSeatPosition(p.seatIndex, TABLE_RADIUS)}
        />
      ))}

      <OrbitControls
        enablePan={false}
        minDistance={6}
        maxDistance={14}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.5}
        target={[0, 0.5, 0]}
      />
    </>
  );
}

export default function TableScene() {
  return (
    <div className="absolute inset-0">
      <Canvas
        camera={{ position: [0, 10, 8], fov: 45 }}
        shadows
      >
        <Scene />
      </Canvas>
    </div>
  );
}
