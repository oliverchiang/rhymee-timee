'use client';

import { useEffect, useState } from 'react';
import { useGameStore } from '@/lib/store';

export default function Timer() {
  const roundEndsAt = useGameStore((s) => s.roundEndsAt);
  const [progress, setProgress] = useState(1);
  const [timeLeft, setTimeLeft] = useState(20);

  useEffect(() => {
    if (!roundEndsAt) return;

    const totalMs = 20_000;
    let raf: number;

    const tick = () => {
      const remaining = Math.max(0, roundEndsAt - Date.now());
      setProgress(remaining / totalMs);
      setTimeLeft(Math.ceil(remaining / 1000));
      if (remaining > 0) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [roundEndsAt]);

  const color =
    progress > 0.5 ? 'bg-emerald-500' : progress > 0.25 ? 'bg-amber-500' : 'bg-red-500';

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1">
        <span className="text-white/60 text-xs uppercase tracking-wide">Time</span>
        <span className="text-white font-mono font-bold text-lg">{timeLeft}s</span>
      </div>
      <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-colors duration-300`}
          style={{ width: `${progress * 100}%` }}
        />
      </div>
    </div>
  );
}
