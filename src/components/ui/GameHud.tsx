'use client';

import { useState, useRef, useEffect } from 'react';
import { useGameStore } from '@/lib/store';
import { getSocket } from '@/lib/socket';
import Timer from './Timer';
import { SEAT_COLORS } from '@/lib/constants';

export default function GameHud() {
  const roomCode = useGameStore((s) => s.roomCode);
  const clueWord = useGameStore((s) => s.clueWord);
  const roundNumber = useGameStore((s) => s.roundNumber);
  const totalRounds = useGameStore((s) => s.totalRounds);
  const players = useGameStore((s) => s.players);
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    setGuess('');
    setFeedback(null);
  }, [clueWord]);

  useEffect(() => {
    const socket = getSocket();
    const handler = ({ valid, message }: { valid: boolean; message?: string }) => {
      if (!valid && message) {
        setFeedback(message);
        setTimeout(() => setFeedback(null), 1500);
      }
    };
    socket.on('guess_result', handler);
    return () => { socket.off('guess_result', handler); };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guess.trim() || !roomCode) return;
    getSocket().emit('submit_guess', { roomCode, guess: guess.trim() });
    setGuess('');
    inputRef.current?.focus();
  };

  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className="absolute inset-0 z-10 flex flex-col pointer-events-none">
      {/* Top bar */}
      <div className="flex items-center justify-between p-4 pointer-events-auto">
        <div className="bg-black/60 backdrop-blur-md rounded-xl px-4 py-2 border border-white/10">
          <span className="text-white/50 text-xs">Round </span>
          <span className="text-white font-bold">{roundNumber}/{totalRounds}</span>
        </div>
        <div className="bg-black/60 backdrop-blur-md rounded-xl px-4 py-2 border border-white/10">
          <span className="text-white/50 text-xs">Room </span>
          <span className="text-white font-mono font-bold">{roomCode}</span>
        </div>
      </div>

      {/* Center: clue word */}
      <div className="flex-1 flex flex-col items-center justify-center gap-6">
        <div className="text-center">
          <p className="text-violet-300 text-sm uppercase tracking-widest mb-2">
            What rhymes with...
          </p>
          <h2 className="text-6xl font-black text-white tracking-tight">
            {clueWord?.toUpperCase()}
          </h2>
        </div>
      </div>

      {/* Bottom panel */}
      <div className="p-4 pointer-events-auto">
        <div className="max-w-lg mx-auto space-y-3">
          <Timer />

          {feedback && (
            <div className="text-center text-red-400 text-sm font-medium animate-pulse">
              {feedback}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              placeholder="Type a rhyming word..."
              className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500 text-lg"
              autoComplete="off"
            />
            <button
              type="submit"
              disabled={!guess.trim()}
              className="px-6 py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white font-bold rounded-lg transition-colors"
            >
              Go!
            </button>
          </form>
        </div>
      </div>

      {/* Scoreboard sidebar */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-auto">
        <div className="bg-black/60 backdrop-blur-md rounded-xl p-3 border border-white/10 min-w-[140px]">
          <p className="text-white/50 text-xs uppercase tracking-wide mb-2">Scores</p>
          {sortedPlayers.map((p, i) => (
            <div key={p.id} className="flex items-center gap-2 py-1">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: SEAT_COLORS[p.seatIndex] }}
              />
              <span className="text-white text-sm flex-1 truncate">{p.nickname}</span>
              <span className="text-white font-bold text-sm">{p.score}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
