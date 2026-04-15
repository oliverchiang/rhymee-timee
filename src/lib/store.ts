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

  // Track which round we've set a local timer for
  _lastTimerRound: number;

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
  remainingMs: number | null;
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
  _lastTimerRound: 0,
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...initialState,

  setRoom: (roomCode, playerId, nickname, difficulty, players) =>
    set({ roomCode, myPlayerId: playerId, nickname, difficulty, players, gamePhase: 'lobby' }),

  updateFromServer: (data: ServerState) => {
    const state = get();

    // Only update the local timer deadline when we enter a new round
    // This prevents the timer from jittering on every poll
    let roundEndsAt = state.roundEndsAt;
    if (data.phase === 'playing' && data.roundNumber !== state._lastTimerRound && data.remainingMs !== null) {
      roundEndsAt = Date.now() + data.remainingMs;
    }

    set({
      gamePhase: data.phase as GamePhase,
      difficulty: data.difficulty as Difficulty,
      players: data.players,
      roundNumber: data.roundNumber,
      totalRounds: data.totalRounds,
      clueWord: data.clueWord,
      roundEndsAt,
      _lastTimerRound: data.phase === 'playing' ? data.roundNumber : state._lastTimerRound,
      roundWinnerId: data.roundWinnerId,
      roundWinnerNickname: data.roundWinnerNickname,
      winningRhyme: data.winningRhyme,
      exampleAnswer: data.exampleAnswer,
      scores: data.scores,
    });
  },

  setGuessError: (msg) => set({ guessError: msg }),

  reset: () => set(initialState),
}));
