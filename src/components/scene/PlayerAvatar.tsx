'use client';

import { Html } from '@react-three/drei';
import { SEAT_COLORS } from '@/lib/constants';
import FeedbackRing from './FeedbackRing';

interface PlayerAvatarProps {
  nickname: string;
  seatIndex: number;
  score: number;
  isMe: boolean;
  isWinner: boolean;
  position: [number, number, number];
}

export default function PlayerAvatar({
  nickname,
  seatIndex,
  score,
  isMe,
  isWinner,
  position,
}: PlayerAvatarProps) {
  const color = SEAT_COLORS[seatIndex] ?? '#ffffff';

  return (
    <group position={position}>
      {/* Body */}
      <mesh position={[0, 0.7, 0]} castShadow>
        <capsuleGeometry args={[0.2, 0.4, 8, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={isMe ? color : '#000000'}
          emissiveIntensity={isMe ? 0.3 : 0}
          roughness={0.6}
        />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>

      {/* Name label */}
      <Html
        position={[0, 1.6, 0]}
        center
        distanceFactor={8}
        style={{ pointerEvents: 'none' }}
      >
        <div className="text-center whitespace-nowrap">
          <div
            className={`text-sm font-bold px-2 py-0.5 rounded-full ${
              isMe
                ? 'bg-violet-600 text-white'
                : 'bg-black/70 text-white'
            }`}
          >
            {nickname}
          </div>
          <div className="text-xs text-white/80 font-mono mt-0.5">{score} pts</div>
        </div>
      </Html>

      <FeedbackRing active={isWinner} position={[0, 0, 0]} />
    </group>
  );
}
