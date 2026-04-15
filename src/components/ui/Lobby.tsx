'use client';

import { useGameStore } from '@/lib/store';
import { useIsHost } from '@/hooks/useGameState';
import { startGame } from '@/lib/api';
import { SEAT_COLORS, MIN_PLAYERS_TO_START } from '@/lib/constants';

const DIFFICULTY_LABELS = { easy: 'Easy', medium: 'Medium', hard: 'Hard' } as const;

export default function Lobby() {
  const roomCode = useGameStore((s) => s.roomCode);
  const playerId = useGameStore((s) => s.myPlayerId);
  const players = useGameStore((s) => s.players);
  const difficulty = useGameStore((s) => s.difficulty);
  const isHost = useIsHost();
  const canStart = players.length >= MIN_PLAYERS_TO_START;

  const handleStart = async () => {
    if (!roomCode || !playerId) return;
    await startGame(roomCode, playerId);
  };

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
      <div className="bg-black/70 backdrop-blur-md rounded-2xl p-8 max-w-sm w-full shadow-2xl border border-white/10 pointer-events-auto">
        <h2 className="text-2xl font-bold text-white text-center mb-1">Waiting Room</h2>
        <div className="text-center mb-6">
          <span className="text-violet-300 text-sm">Room Code: </span>
          <span className="font-mono text-2xl font-black text-white tracking-widest">
            {roomCode}
          </span>
          <span className="ml-2 text-xs bg-white/10 text-violet-300 px-2 py-0.5 rounded-full">
            {DIFFICULTY_LABELS[difficulty]}
          </span>
        </div>

        <div className="space-y-2 mb-6">
          <p className="text-white/60 text-xs uppercase tracking-wide">
            Players ({players.length}/8)
          </p>
          {players.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-3 px-3 py-2 bg-white/5 rounded-lg"
            >
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: SEAT_COLORS[p.seatIndex] }}
              />
              <span className="text-white font-medium flex-1">{p.nickname}</span>
              {p.isHost && (
                <span className="text-xs bg-violet-600 text-white px-2 py-0.5 rounded-full">
                  Host
                </span>
              )}
            </div>
          ))}
        </div>

        {isHost ? (
          <button
            onClick={handleStart}
            disabled={!canStart}
            className="w-full py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-colors"
          >
            {canStart ? 'Start Game' : `Need ${MIN_PLAYERS_TO_START} players to start`}
          </button>
        ) : (
          <p className="text-center text-white/50 text-sm">
            Waiting for host to start...
          </p>
        )}
      </div>
    </div>
  );
}
