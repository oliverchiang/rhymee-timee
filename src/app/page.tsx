'use client';

import dynamic from 'next/dynamic';
import { useGameStore } from '@/lib/store';
import { usePolling } from '@/hooks/usePolling';
import HomeForm from '@/components/ui/HomeForm';
import Lobby from '@/components/ui/Lobby';
import GameHud from '@/components/ui/GameHud';
import RoundResult from '@/components/ui/RoundResult';
import GameOver from '@/components/ui/GameOver';

const TableScene = dynamic(() => import('@/components/scene/TableScene'), {
  ssr: false,
});

export default function Home() {
  usePolling();
  const gamePhase = useGameStore((s) => s.gamePhase);

  if (gamePhase === 'home') {
    return <HomeForm />;
  }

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
