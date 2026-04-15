import { NextResponse } from 'next/server';
import { getGameManager } from '@/server/game-manager';

export async function POST(req: Request) {
  const { roomCode, playerId } = await req.json();
  const gm = getGameManager();
  const room = gm.getRoom(roomCode);

  if (!room) return NextResponse.json({ error: 'Room not found' }, { status: 404 });

  const player = room.players.get(playerId);
  if (!player?.isHost) return NextResponse.json({ error: 'Not the host' }, { status: 403 });

  const success = await gm.startGame(roomCode);
  if (!success) return NextResponse.json({ error: 'Cannot start game' }, { status: 400 });

  return NextResponse.json({ ok: true });
}
