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

  guessError: string | null;

  setRoom: (roomCode: string, playerId: string, nickname: string, difficulty: Difficulty, players: ClientPlayer[]) => void;
  updateFromServer: (data: ServerState) => void;
  setGuessError: (msg: string | null) => void;
  reset: () => void;
}

export interface ServerState {
  phase: string;
  difficulty: string;
  players: ClientPlayer[];
  roundNumber: number;
  totalRounds: number;
  clueWord: string | null;
  roundEndsAt: number | null;
  roundWinnerId: string | null;
  roundWinnerNickname: string | null;
  winningRhyme: string | null;
  exampleAnswer: string | null;
  scores: Score[];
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
  guessError: null,
};

export const useGameStore = create<GameStore>((set) => ({
  ...initialState,

  setRoom: (roomCode, playerId, nickname, difficulty, players) =>
    set({ roomCode, myPlayerId: playerId, nickname, difficulty, players, gamePhase: 'lobby' }),

  updateFromServer: (data: ServerState) =>
    set({
      gamePhase: data.phase as GamePhase,
      difficulty: data.difficulty as Difficulty,
      players: data.players,
      roundNumber: data.roundNumber,
      totalRounds: data.totalRounds,
      clueWord: data.clueWord,
      roundEndsAt: data.roundEndsAt,
      roundWinnerId: data.roundWinnerId,
      roundWinnerNickname: data.roundWinnerNickname,
      winningRhyme: data.winningRhyme,
      exampleAnswer: data.exampleAnswer,
      scores: data.scores,
    }),

  setGuessError: (msg) => set({ guessError: msg }),

  reset: () => set(initialState),
}));
