import { NextResponse } from 'next/server';
import { getGameManager } from '@/server/game-manager';

export async function POST(req: Request) {
  const { nickname, difficulty } = await req.json();
  const gm = getGameManager();
  const playerId = gm.generatePlayerId();
  const diff = (difficulty === 'easy' || difficulty === 'medium' || difficulty === 'hard') ? difficulty : 'medium';
  const { code, player } = gm.createRoom(playerId, nickname, diff);
  const room = gm.getRoom(code)!;

  return NextResponse.json({
    roomCode: code,
    playerId: player.id,
    difficulty: room.difficulty,
    players: gm.getPlayersArray(room),
  });
}
