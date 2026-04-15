'use client';

import { useEffect, useRef } from 'react';
import { useGameStore } from '@/lib/store';

const POLL_INTERVAL = 500;

export function usePolling() {
  const roomCode = useGameStore((s) => s.roomCode);
  const playerId = useGameStore((s) => s.myPlayerId);
  const gamePhase = useGameStore((s) => s.gamePhase);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!roomCode || !playerId || gamePhase === 'home') {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const poll = async () => {
      try {
        const res = await fetch(`/api/game/state?roomCode=${roomCode}&playerId=${playerId}`);
        if (!res.ok) return;
        const data = await res.json();
        useGameStore.getState().updateFromServer(data);
      } catch {
        // Silently ignore network errors during polling
      }
    };

    // Poll immediately, then on interval
    poll();
    intervalRef.current = setInterval(poll, POLL_INTERVAL);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [roomCode, playerId, gamePhase]);
}
