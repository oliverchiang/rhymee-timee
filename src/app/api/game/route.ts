import { NextResponse } from 'next/server';
import { getGameManager } from '@/server/game-manager';
import type { Difficulty } from '@/lib/words';

export const dynamic = 'force-dynamic';

// Single API route for all game operations — ensures same serverless instance
export async function POST(req: Request) {
  const body = await req.json();
  const { action } = body;
  const gm = getGameManager();

  switch (action) {
    case 'create_room': {
      const { nickname, difficulty } = body;
      const playerId = gm.generatePlayerId();
      const diff: Difficulty = (difficulty === 'easy' || difficulty === 'medium' || difficulty === 'hard') ? difficulty : 'medium';
      const { code, player } = gm.createRoom(playerId, nickname, diff);
      const room = gm.getRoom(code)!;
      return NextResponse.json({
        roomCode: code,
        playerId: player.id,
        difficulty: room.difficulty,
        players: gm.getPlayersArray(room),
      });
    }

    case 'join_room': {
      const { roomCode, nickname } = body;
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

    case 'start_game': {
      const { roomCode, playerId } = body;
      const room = gm.getRoom(roomCode);
      if (!room) return NextResponse.json({ error: 'Room not found' }, { status: 404 });
      const player = room.players.get(playerId);
      if (!player?.isHost) return NextResponse.json({ error: 'Not the host' }, { status: 403 });
      const success = await gm.startGame(roomCode);
      if (!success) return NextResponse.json({ error: 'Cannot start game' }, { status: 400 });
      return NextResponse.json({ ok: true });
    }

    case 'submit_guess': {
      const { roomCode, playerId, guess } = body;
      const result = await gm.submitGuess(roomCode, playerId, guess);
      if (!result) return NextResponse.json({ error: 'Cannot submit guess' }, { status: 400 });
      return NextResponse.json({ valid: result.valid });
    }

    case 'play_again': {
      const { roomCode, playerId } = body;
      const room = gm.getRoom(roomCode);
      if (!room) return NextResponse.json({ error: 'Room not found' }, { status: 404 });
      const player = room.players.get(playerId);
      if (!player?.isHost) return NextResponse.json({ error: 'Not the host' }, { status: 403 });
      gm.resetToLobby(roomCode);
      return NextResponse.json({ ok: true });
    }

    case 'poll': {
      const { roomCode, playerId } = body;
      if (!roomCode || !playerId) {
        return NextResponse.json({ error: 'Missing roomCode or playerId' }, { status: 400 });
      }
      const room = gm.getRoom(roomCode);
      if (!room) return NextResponse.json({ error: 'Room not found' }, { status: 404 });
      await gm.checkAndAdvance(room);
      return NextResponse.json(gm.getClientState(room, playerId));
    }

    default:
      return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  }
}
