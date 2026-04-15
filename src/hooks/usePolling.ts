'use client';

import { useEffect, useRef } from 'react';
import { useGameStore } from '@/lib/store';
import { pollState } from '@/lib/api';

const POLL_INTERVAL = 500;

export function usePolling() {
  const roomCode = useGameStore((s) => s.roomCode);
  const playerId = useGameStore((s) => s.myPlayerId);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollingRef = useRef(false);

  useEffect(() => {
    if (!roomCode || !playerId) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const poll = async () => {
      // Prevent overlapping polls
      if (pollingRef.current) return;
      pollingRef.current = true;
      try {
        const data = await pollState(roomCode, playerId);
        useGameStore.getState().updateFromServer(data);
      } catch {
        // Silently ignore network errors during polling
      } finally {
        pollingRef.current = false;
      }
    };

    poll();
    intervalRef.current = setInterval(poll, POLL_INTERVAL);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [roomCode, playerId]);
}
