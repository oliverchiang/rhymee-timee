import { NextResponse } from 'next/server';
import { getGameManager } from '@/server/game-manager';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const roomCode = searchParams.get('roomCode');
  const playerId = searchParams.get('playerId');

  if (!roomCode || !playerId) {
    return NextResponse.json({ error: 'Missing roomCode or playerId' }, { status: 400 });
  }

  const gm = getGameManager();
  const room = gm.getRoom(roomCode);

  if (!room) return NextResponse.json({ error: 'Room not found' }, { status: 404 });

  // Lazily advance game state (handle timeouts, round transitions)
  await gm.checkAndAdvance(room);

  return NextResponse.json(gm.getClientState(room, playerId));
}
