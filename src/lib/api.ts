'use client';

export async function createRoom(nickname: string, difficulty: string) {
  const res = await fetch('/api/room/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nickname, difficulty }),
  });
  return res.json();
}

export async function joinRoom(roomCode: string, nickname: string) {
  const res = await fetch('/api/room/join', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roomCode, nickname }),
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || 'Failed to join');
  }
  return res.json();
}

export async function startGame(roomCode: string, playerId: string) {
  const res = await fetch('/api/game/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roomCode, playerId }),
  });
  return res.json();
}

export async function submitGuess(roomCode: string, playerId: string, guess: string) {
  const res = await fetch('/api/game/guess', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roomCode, playerId, guess }),
  });
  return res.json();
}

export async function playAgain(roomCode: string, playerId: string) {
  const res = await fetch('/api/game/play-again', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roomCode, playerId }),
  });
  return res.json();
}
