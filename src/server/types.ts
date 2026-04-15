export interface Player {
  id: string;
  nickname: string;
  seatIndex: number;
  score: number;
  isHost: boolean;
}

export type GameState = 'lobby' | 'playing' | 'round_end' | 'game_over';

export interface Room {
  code: string;
  state: GameState;
  difficulty: 'easy' | 'medium' | 'hard';
  players: Map<string, Player>;
  currentWord: string | null;
  roundNumber: number;
  totalRounds: number;
  roundEndsAt: number | null;
  roundEndedAt: number | null;
  roundWinner: string | null;
  winnerNickname: string | null;
  winningRhyme: string | null;
  exampleAnswer: string | null;
  validRhymes: Set<string> | null;
  usedWords: Set<string>;
  lastActivity: number;
}

export interface ClientPlayer {
  id: string;
  nickname: string;
  seatIndex: number;
  score: number;
  isHost: boolean;
}

export interface Score {
  id: string;
  nickname: string;
  score: number;
}
