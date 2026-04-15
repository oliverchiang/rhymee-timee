'use client';

import { create } from 'zustand';
import type { ClientPlayer, Score } from '../server/types';
import type { Difficulty } from './words';

export type GamePhase = 'home' | 'lobby' | 'playing' | 'round_end' | 'game_over';

interface GameStore {
  roomCode: string | null;
  myPlayerId: string | null;
  nickname: string | null;
  difficulty: Difficulty;

  players: ClientPlayer[];
  gamePhase: GamePhase;
  roundNumber: number;
  totalRounds: number;
  clueWord: string | null;
  roundEndsAt: number | null;

  roundWinnerId: string | null;
  roundWinnerNickname: string | null;
  winningRhyme: string | null;
  exampleAnswer: string | null;
  scores: Score[];

  setConnection: (roomCode: string, myPlayerId: string, nickname: string) => void;
  setPlayers: (players: ClientPlayer[]) => void;
  setGamePhase: (phase: GamePhase) => void;
  gameStarted: (totalRounds: number) => void;
  newRound: (roundNumber: number, clueWord: string, endsAt: number) => void;
  roundEnd: (
    winnerId: string | null,
    winnerNickname: string | null,
    winningRhyme: string | null,
    scores: Score[],
    exampleAnswer: string | null
  ) => void;
  gameOver: (finalScores: Score[], winnerId: string) => void;
  backToLobby: (players: ClientPlayer[]) => void;
  reset: () => void;
}

const initialState = {
  roomCode: null,
  myPlayerId: null,
  nickname: null,
  difficulty: 'medium' as Difficulty,
  players: [],
  gamePhase: 'home' as GamePhase,
  roundNumber: 0,
  totalRounds: 10,
  clueWord: null,
  roundEndsAt: null,
  roundWinnerId: null,
  roundWinnerNickname: null,
  winningRhyme: null,
  exampleAnswer: null,
  scores: [],
};

export const useGameStore = create<GameStore>((set) => ({
  ...initialState,

  setConnection: (roomCode, myPlayerId, nickname) =>
    set({ roomCode, myPlayerId, nickname, gamePhase: 'lobby' }),

  setPlayers: (players) => set({ players }),

  setGamePhase: (phase) => set({ gamePhase: phase }),

  gameStarted: (totalRounds) => set({ totalRounds, gamePhase: 'playing' }),

  newRound: (roundNumber, clueWord, endsAt) =>
    set({
      roundNumber,
      clueWord,
      roundEndsAt: endsAt,
      gamePhase: 'playing',
      roundWinnerId: null,
      roundWinnerNickname: null,
      winningRhyme: null,
      exampleAnswer: null,
    }),

  roundEnd: (winnerId, winnerNickname, winningRhyme, scores, exampleAnswer) =>
    set({
      gamePhase: 'round_end',
      roundWinnerId: winnerId,
      roundWinnerNickname: winnerNickname,
      winningRhyme: winningRhyme,
      exampleAnswer,
      scores,
    }),

  gameOver: (finalScores, winnerId) =>
    set({
      gamePhase: 'game_over',
      scores: finalScores,
      roundWinnerId: winnerId,
    }),

  backToLobby: (players) =>
    set({
      ...initialState,
      roomCode: useGameStore.getState().roomCode,
      myPlayerId: useGameStore.getState().myPlayerId,
      nickname: useGameStore.getState().nickname,
      difficulty: useGameStore.getState().difficulty,
      players,
      gamePhase: 'lobby',
    }),

  reset: () => set(initialState),
}));
