import { NextResponse } from 'next/server';
import { getGameManager } from '@/server/game-manager';

export async function POST(req: Request) {
  const { roomCode, playerId, guess } = await req.json();
  const gm = getGameManager();

  const result = await gm.submitGuess(roomCode, playerId, guess);
  if (!result) return NextResponse.json({ error: 'Cannot submit guess' }, { status: 400 });

  return NextResponse.json({ valid: result.valid });
}
