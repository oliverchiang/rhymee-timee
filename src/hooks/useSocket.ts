'use client';

import { useEffect } from 'react';
import { getSocket } from '../lib/socket';
import { useGameStore } from '../lib/store';
import type { ClientPlayer, Score } from '../server/types';

let initialized = false;

function setupSocket() {
  if (initialized) return;
  initialized = true;

  const socket = getSocket();

  socket.on('connect', () => {
    console.log('[Socket] Connected:', socket.id);
  });

  socket.on('room_created', ({ roomCode, player, difficulty }: { roomCode: string; player: ClientPlayer; difficulty: string }) => {
    useGameStore.setState({
      roomCode,
      myPlayerId: player.id,
      nickname: player.nickname,
      difficulty: difficulty as any,
      players: [player],
      gamePhase: 'lobby',
    });
  });

  socket.on('room_joined', ({ roomCode, player, difficulty }: { roomCode: string; player: ClientPlayer; difficulty: string }) => {
    useGameStore.setState({
      roomCode,
      myPlayerId: player.id,
      nickname: player.nickname,
      difficulty: difficulty as any,
      gamePhase: 'lobby',
    });
  });

  socket.on('player_joined', ({ players }: { players: ClientPlayer[] }) => {
    useGameStore.setState({ players });
  });

  socket.on('join_error', ({ message }: { message: string }) => {
    alert(message);
  });

  socket.on('game_started', ({ totalRounds }: { totalRounds: number }) => {
    useGameStore.getState().gameStarted(totalRounds);
  });

  socket.on('new_round', ({ roundNumber, clueWord, endsAt }: { roundNumber: number; clueWord: string; endsAt: number }) => {
    useGameStore.getState().newRound(roundNumber, clueWord, endsAt);
  });

  socket.on('round_end', ({ winnerId, winnerNickname, winningRhyme, scores, exampleAnswer }: {
    winnerId: string | null;
    winnerNickname: string | null;
    winningRhyme: string | null;
    scores: Score[];
    exampleAnswer: string | null;
  }) => {
    useGameStore.getState().roundEnd(winnerId, winnerNickname, winningRhyme, scores, exampleAnswer);
  });

  socket.on('game_over', ({ finalScores, winnerId }: { finalScores: Score[]; winnerId: string }) => {
    useGameStore.getState().gameOver(finalScores, winnerId);
  });

  socket.on('back_to_lobby', ({ players }: { players: ClientPlayer[] }) => {
    useGameStore.getState().backToLobby(players);
  });

  socket.on('player_left', ({ players }: { players: ClientPlayer[]; newHostId: string | null }) => {
    useGameStore.setState({ players });
  });

  socket.connect();
}

export function useSocket() {
  useEffect(() => {
    setupSocket();
  }, []);

  return getSocket();
}
