'use client';

import { useState } from 'react';
import { getSocket } from '@/lib/socket';
import { NICKNAME_MIN, NICKNAME_MAX, ROOM_CODE_LENGTH } from '@/lib/constants';
import type { Difficulty } from '@/lib/words';

const DIFFICULTY_OPTIONS: { value: Difficulty; label: string; desc: string }[] = [
  { value: 'easy', label: 'Easy', desc: 'Common words, lots of rhymes' },
  { value: 'medium', label: 'Medium', desc: 'Trickier words' },
  { value: 'hard', label: 'Hard', desc: 'Obscure words, fewer rhymes' },
];

export default function HomeForm() {
  const [nickname, setNickname] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');

  const validNickname = nickname.trim().length >= NICKNAME_MIN && nickname.trim().length <= NICKNAME_MAX;

  const handleCreate = () => {
    if (!validNickname) return;
    const s = getSocket();
    if (!s.connected) {
      s.connect();
      s.once('connect', () => {
        s.emit('create_room', { nickname: nickname.trim(), difficulty });
      });
    } else {
      s.emit('create_room', { nickname: nickname.trim(), difficulty });
    }
  };

  const handleJoin = () => {
    if (!validNickname || joinCode.trim().length !== ROOM_CODE_LENGTH) return;
    const s = getSocket();
    if (!s.connected) {
      s.connect();
      s.once('connect', () => {
        s.emit('join_room', { roomCode: joinCode.trim().toUpperCase(), nickname: nickname.trim() });
      });
    } else {
      s.emit('join_room', { roomCode: joinCode.trim().toUpperCase(), nickname: nickname.trim() });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-950 via-indigo-950 to-slate-950">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 w-full max-w-md shadow-2xl border border-white/20">
        <h1 className="text-5xl font-black text-center text-white mb-2 tracking-tight">
          Rhymee Timee
        </h1>
        <p className="text-center text-violet-300 mb-8 text-sm">
          Race to rhyme. First to answer wins!
        </p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-violet-200 mb-1">
              Your Nickname
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Enter nickname..."
              maxLength={NICKNAME_MAX}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-violet-200 mb-2">
              Difficulty
            </label>
            <div className="flex gap-2">
              {DIFFICULTY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setDifficulty(opt.value)}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors border ${
                    difficulty === opt.value
                      ? 'bg-violet-600 border-violet-500 text-white'
                      : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                  }`}
                  title={opt.desc}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="text-white/40 text-xs mt-1">
              {DIFFICULTY_OPTIONS.find((o) => o.value === difficulty)?.desc}
            </p>
          </div>

          <button
            onClick={handleCreate}
            disabled={!validNickname}
            className="w-full py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-colors text-lg"
          >
            Create Game
          </button>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-white/20" />
            <span className="text-white/50 text-sm">or join</span>
            <div className="h-px flex-1 bg-white/20" />
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="Room code"
              maxLength={ROOM_CODE_LENGTH}
              className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-violet-500 tracking-widest text-center font-mono text-lg uppercase"
            />
            <button
              onClick={handleJoin}
              disabled={!validNickname || joinCode.trim().length !== ROOM_CODE_LENGTH}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-colors"
            >
              Join
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
