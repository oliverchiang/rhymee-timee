'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useGameStore } from '@/lib/store';
import { useSocket } from '@/hooks/useSocket';
import { getSocket } from '@/lib/socket';
import Lobby from '@/components/ui/Lobby';
import GameHud from '@/components/ui/GameHud';
import RoundResult from '@/components/ui/RoundResult';
import GameOver from '@/components/ui/GameOver';

const TableScene = dynamic(() => import('@/components/scene/TableScene'), {
  ssr: false,
});

export default function GamePage() {
  const socket = useSocket();
  const params = useParams();
  const roomCode = params.roomCode as string;
  const gamePhase = useGameStore((s) => s.gamePhase);
  const myPlayerId = useGameStore((s) => s.myPlayerId);

  useEffect(() => {
    if (!roomCode || !myPlayerId) return;

    const s = getSocket();

    const handleConnect = () => {
      // After reconnect, the socket has a new ID — rejoin the room
      if (s.id !== myPlayerId) {
        s.emit('rejoin_room', { roomCode, oldPlayerId: myPlayerId });
      }
    };

    const handleRejoinSuccess = ({ playerId }: { playerId: string }) => {
      useGameStore.setState({ myPlayerId: playerId });
    };

    // If already connected but ID differs (page navigation caused reconnect)
    if (s.connected && s.id !== myPlayerId) {
      s.emit('rejoin_room', { roomCode, oldPlayerId: myPlayerId });
    }

    s.on('connect', handleConnect);
    s.on('rejoin_success', handleRejoinSuccess);

    return () => {
      s.off('connect', handleConnect);
      s.off('rejoin_success', handleRejoinSuccess);
    };
  }, [roomCode, myPlayerId]);

  return (
    <div className="relative w-full h-screen bg-slate-950 overflow-hidden">
      <TableScene />

      {gamePhase === 'lobby' && <Lobby />}
      {gamePhase === 'playing' && <GameHud />}
      {gamePhase === 'round_end' && <RoundResult />}
      {gamePhase === 'game_over' && <GameOver />}
    </div>
  );
}
