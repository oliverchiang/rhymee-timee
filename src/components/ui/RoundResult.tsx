'use client';

import { useGameStore } from '@/lib/store';

export default function RoundResult() {
  const winnerId = useGameStore((s) => s.roundWinnerId);
  const winnerNickname = useGameStore((s) => s.roundWinnerNickname);
  const winningRhyme = useGameStore((s) => s.winningRhyme);
  const clueWord = useGameStore((s) => s.clueWord);
  const exampleAnswer = useGameStore((s) => s.exampleAnswer);

  const hasWinner = winnerId && winnerNickname;

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
      <div className="bg-black/80 backdrop-blur-md rounded-2xl p-8 max-w-sm w-full shadow-2xl border border-white/10 text-center">
        {hasWinner ? (
          <>
            <div className="text-5xl mb-4">&#127881;</div>
            <h2 className="text-2xl font-bold text-white mb-2">
              {winnerNickname} scored!
            </h2>
            <p className="text-violet-300">
              <span className="font-bold">{clueWord}</span>
              {' '}&#8594;{' '}
              <span className="font-bold text-emerald-400">{winningRhyme}</span>
            </p>
          </>
        ) : (
          <>
            <div className="text-5xl mb-4">&#9200;</div>
            <h2 className="text-2xl font-bold text-white mb-2">Time&apos;s up!</h2>
            <p className="text-white/60 mb-3">No one answered in time</p>
            {exampleAnswer && (
              <p className="text-violet-300">
                Example: <span className="font-bold">{clueWord}</span>
                {' '}&#8594;{' '}
                <span className="font-bold text-amber-400">{exampleAnswer}</span>
              </p>
            )}
          </>
        )}

        <p className="text-white/40 text-sm mt-4">Next round starting...</p>
      </div>
    </div>
  );
}
