import { NextResponse } from 'next/server';
import { getGameManager } from '@/server/game-manager';

export async function POST(req: Request) {
  const { roomCode, nickname } = await req.json();
  const gm = getGameManager();
  const playerId = gm.generatePlayerId();
  const result = gm.joinRoom(roomCode, playerId, nickname);

  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({
    roomCode: result.room.code,
    playerId: result.player.id,
    difficulty: result.room.difficulty,
    players: gm.getPlayersArray(result.room),
  });
}
