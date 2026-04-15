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
  roundTimer: ReturnType<typeof setTimeout> | null;
  roundEndTimer: ReturnType<typeof setTimeout> | null;
  roundWinner: string | null;
  validRhymes: Set<string> | null;
  usedWords: Set<string>;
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
