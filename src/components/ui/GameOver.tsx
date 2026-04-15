'use client';

import { useGameStore } from '@/lib/store';
import { useIsHost } from '@/hooks/useGameState';
import { playAgain } from '@/lib/api';
import { SEAT_COLORS } from '@/lib/constants';

export default function GameOver() {
  const scores = useGameStore((s) => s.scores);
  const players = useGameStore((s) => s.players);
  const roomCode = useGameStore((s) => s.roomCode);
  const myPlayerId = useGameStore((s) => s.myPlayerId);
  const isHost = useIsHost();

  const handlePlayAgain = async () => {
    if (!roomCode || !myPlayerId) return;
    await playAgain(roomCode, myPlayerId);
  };

  const getPlayerSeat = (id: string) =>
    players.find((p) => p.id === id)?.seatIndex ?? 0;

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
      <div className="bg-black/80 backdrop-blur-md rounded-2xl p-8 max-w-sm w-full shadow-2xl border border-white/10 pointer-events-auto">
        <div className="text-5xl text-center mb-4">&#127942;</div>
        <h2 className="text-2xl font-bold text-white text-center mb-6">Game Over!</h2>

        <div className="space-y-2 mb-6">
          {scores.map((s, i) => (
            <div
              key={s.id}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg ${
                i === 0 ? 'bg-amber-500/20 border border-amber-500/30' : 'bg-white/5'
              }`}
            >
              <span className="text-white/60 font-bold w-6 text-center">
                {i === 0 ? '&#128081;' : `#${i + 1}`}
              </span>
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: SEAT_COLORS[getPlayerSeat(s.id)] }}
              />
              <span className={`flex-1 font-medium ${s.id === myPlayerId ? 'text-violet-300' : 'text-white'}`}>
                {s.nickname}
                {s.id === myPlayerId && ' (you)'}
              </span>
              <span className="text-white font-bold text-lg">{s.score}</span>
            </div>
          ))}
        </div>

        {isHost ? (
          <button
            onClick={handlePlayAgain}
            className="w-full py-3 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-lg transition-colors"
          >
            Play Again
          </button>
        ) : (
          <p className="text-center text-white/50 text-sm">
            Waiting for host to restart...
          </p>
        )}
      </div>
    </div>
  );
}
