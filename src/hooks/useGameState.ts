'use client';

import { useGameStore } from '../lib/store';

export function useIsHost(): boolean {
  const myId = useGameStore((s) => s.myPlayerId);
  const players = useGameStore((s) => s.players);
  return players.find((p) => p.id === myId)?.isHost ?? false;
}

export function useMyPlayer() {
  const myId = useGameStore((s) => s.myPlayerId);
  const players = useGameStore((s) => s.players);
  return players.find((p) => p.id === myId) ?? null;
}
