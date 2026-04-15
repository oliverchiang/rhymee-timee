'use client';

async function gameApi(body: Record<string, unknown>) {
  const res = await fetch('/api/game', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export async function createRoom(nickname: string, difficulty: string) {
  return gameApi({ action: 'create_room', nickname, difficulty });
}

export async function joinRoom(roomCode: string, nickname: string) {
  return gameApi({ action: 'join_room', roomCode, nickname });
}

export async function startGame(roomCode: string, playerId: string) {
  return gameApi({ action: 'start_game', roomCode, playerId });
}

export async function submitGuess(roomCode: string, playerId: string, guess: string) {
  return gameApi({ action: 'submit_guess', roomCode, playerId, guess });
}

export async function playAgain(roomCode: string, playerId: string) {
  return gameApi({ action: 'play_again', roomCode, playerId });
}

export async function pollState(roomCode: string, playerId: string) {
  return gameApi({ action: 'poll', roomCode, playerId });
}
