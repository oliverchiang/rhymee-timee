import { Room, Player, Score } from './types';
import { fetchRhymes, isValidRhyme, clearCache } from './rhyme-validator';
import { getWordsForDifficulty, Difficulty } from '../lib/words';
import {
  MAX_PLAYERS,
  MIN_PLAYERS_TO_START,
  ROUND_TIME_MS,
  ROUND_END_DELAY_MS,
  TOTAL_ROUNDS,
  ROOM_CODE_LENGTH,
} from '../lib/constants';

// Singleton that survives across API route invocations (same serverless instance)
const globalForGame = globalThis as unknown as { __gameManager: GameManager };

export function getGameManager(): GameManager {
  if (!globalForGame.__gameManager) {
    globalForGame.__gameManager = new GameManager();
  }
  return globalForGame.__gameManager;
}

export class GameManager {
  rooms = new Map<string, Room>();

  private generateCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    let code: string;
    do {
      code = Array.from({ length: ROOM_CODE_LENGTH }, () =>
        chars[Math.floor(Math.random() * chars.length)]
      ).join('');
    } while (this.rooms.has(code));
    return code;
  }

  generatePlayerId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  createRoom(playerId: string, nickname: string, difficulty: Difficulty = 'medium'): { code: string; player: Player } {
    const code = this.generateCode();
    const player: Player = {
      id: playerId,
      nickname,
      seatIndex: 0,
      score: 0,
      isHost: true,
    };

    const room: Room = {
      code,
      state: 'lobby',
      difficulty,
      players: new Map([[playerId, player]]),
      currentWord: null,
      roundNumber: 0,
      totalRounds: TOTAL_ROUNDS,
      roundEndsAt: null,
      roundEndedAt: null,
      roundWinner: null,
      winnerNickname: null,
      winningRhyme: null,
      exampleAnswer: null,
      validRhymes: null,
      usedWords: new Set(),
      lastActivity: Date.now(),
    };

    this.rooms.set(code, room);
    this.cleanupStaleRooms();
    return { code, player };
  }

  joinRoom(code: string, playerId: string, nickname: string): { room: Room; player: Player } | { error: string } {
    const room = this.rooms.get(code.toUpperCase());
    if (!room) return { error: 'Room not found' };
    if (room.state !== 'lobby') return { error: 'Game already in progress' };
    if (room.players.size >= MAX_PLAYERS) return { error: 'Room is full' };

    const takenSeats = new Set([...room.players.values()].map((p) => p.seatIndex));
    let seatIndex = 0;
    while (takenSeats.has(seatIndex)) seatIndex++;

    const player: Player = {
      id: playerId,
      nickname,
      seatIndex,
      score: 0,
      isHost: false,
    };

    room.players.set(playerId, player);
    room.lastActivity = Date.now();
    return { room, player };
  }

  getRoom(code: string): Room | undefined {
    return this.rooms.get(code.toUpperCase());
  }

  getPlayersArray(room: Room): Player[] {
    return [...room.players.values()].sort((a, b) => a.seatIndex - b.seatIndex);
  }

  getScores(room: Room): Score[] {
    return [...room.players.values()]
      .map((p) => ({ id: p.id, nickname: p.nickname, score: p.score }))
      .sort((a, b) => b.score - a.score);
  }

  async startGame(code: string): Promise<boolean> {
    const room = this.rooms.get(code);
    if (!room || room.state !== 'lobby' || room.players.size < MIN_PLAYERS_TO_START) return false;

    room.state = 'playing';
    room.roundNumber = 0;
    for (const p of room.players.values()) p.score = 0;

    await this.startNextRound(room);
    return true;
  }

  private pickWord(room: Room): string {
    const words = getWordsForDifficulty(room.difficulty);
    const available = words.filter((w) => !room.usedWords.has(w));
    const pool = available.length > 0 ? available : words;
    const word = pool[Math.floor(Math.random() * pool.length)];
    room.usedWords.add(word);
    return word;
  }

  private getExampleAnswer(room: Room): string | null {
    if (!room.validRhymes || room.validRhymes.size === 0) return null;
    const rhymes = [...room.validRhymes];
    const sorted = rhymes.filter((w) => !w.includes(' ')).sort((a, b) => a.length - b.length);
    return sorted[0] ?? rhymes[0];
  }

  private async startNextRound(room: Room): Promise<void> {
    room.roundNumber++;
    room.state = 'playing';
    room.roundWinner = null;
    room.winnerNickname = null;
    room.winningRhyme = null;
    room.exampleAnswer = null;
    room.roundEndedAt = null;

    const word = this.pickWord(room);
    room.currentWord = word;

    try {
      room.validRhymes = await fetchRhymes(word);
    } catch {
      try {
        room.validRhymes = await fetchRhymes(word);
      } catch {
        room.usedWords.delete(word);
        const alt = this.pickWord(room);
        room.currentWord = alt;
        room.validRhymes = await fetchRhymes(alt);
      }
    }

    room.roundEndsAt = Date.now() + ROUND_TIME_MS;
    room.lastActivity = Date.now();
  }

  // Called on every poll — lazily advances game state
  async checkAndAdvance(room: Room): Promise<void> {
    room.lastActivity = Date.now();

    // Check if round timed out
    if (room.state === 'playing' && room.roundEndsAt && Date.now() > room.roundEndsAt) {
      room.state = 'round_end';
      room.exampleAnswer = this.getExampleAnswer(room);
      if (room.currentWord) clearCache(room.currentWord);
      room.roundEndedAt = Date.now();
    }

    // Check if round_end delay has passed → advance
    if (room.state === 'round_end' && room.roundEndedAt && Date.now() - room.roundEndedAt > ROUND_END_DELAY_MS) {
      if (room.roundNumber >= room.totalRounds) {
        room.state = 'game_over';
      } else if (room.players.size >= MIN_PLAYERS_TO_START) {
        await this.startNextRound(room);
      } else {
        room.state = 'game_over';
      }
    }
  }

  async submitGuess(code: string, playerId: string, guess: string): Promise<{ valid: boolean } | null> {
    const room = this.rooms.get(code);
    if (!room || room.state !== 'playing' || !room.validRhymes || !room.currentWord) return null;

    // Check if round already expired
    if (room.roundEndsAt && Date.now() > room.roundEndsAt) return null;

    const valid = await isValidRhyme(guess, room.currentWord, room.validRhymes);
    if (!valid) return { valid: false };

    // Re-check state after async
    if (room.state !== 'playing') return null;

    const player = room.players.get(playerId);
    if (!player) return null;

    player.score++;
    room.roundWinner = playerId;
    room.winnerNickname = player.nickname;
    room.winningRhyme = guess.trim().toLowerCase();
    room.state = 'round_end';
    if (room.currentWord) clearCache(room.currentWord);
    room.roundEndedAt = Date.now();
    room.lastActivity = Date.now();

    return { valid: true };
  }

  getClientState(room: Room, playerId: string) {
    // Send remaining ms instead of absolute timestamp to avoid clock skew
    const remainingMs = room.roundEndsAt ? Math.max(0, room.roundEndsAt - Date.now()) : null;

    return {
      phase: room.state,
      difficulty: room.difficulty,
      players: this.getPlayersArray(room),
      roundNumber: room.roundNumber,
      totalRounds: room.totalRounds,
      clueWord: room.currentWord,
      remainingMs,
      roundWinnerId: room.roundWinner,
      roundWinnerNickname: room.winnerNickname,
      winningRhyme: room.winningRhyme,
      exampleAnswer: room.exampleAnswer,
      scores: this.getScores(room),
    };
  }

  removePlayer(code: string, playerId: string): boolean {
    const room = this.rooms.get(code.toUpperCase());
    if (!room) return false;

    const player = room.players.get(playerId);
    if (!player) return false;

    const wasHost = player.isHost;
    room.players.delete(playerId);

    if (room.players.size === 0) {
      this.rooms.delete(room.code);
      return true;
    }

    if (wasHost) {
      const first = [...room.players.values()][0];
      first.isHost = true;
    }

    return true;
  }

  resetToLobby(code: string): boolean {
    const room = this.rooms.get(code);
    if (!room) return false;

    room.state = 'lobby';
    room.currentWord = null;
    room.roundNumber = 0;
    room.roundWinner = null;
    room.winnerNickname = null;
    room.winningRhyme = null;
    room.exampleAnswer = null;
    room.validRhymes = null;
    room.roundEndsAt = null;
    room.roundEndedAt = null;
    room.usedWords.clear();
    for (const p of room.players.values()) p.score = 0;

    return true;
  }

  // Remove rooms inactive for more than 30 minutes
  private cleanupStaleRooms(): void {
    const cutoff = Date.now() - 30 * 60 * 1000;
    for (const [code, room] of this.rooms) {
      if (room.lastActivity < cutoff) {
        this.rooms.delete(code);
      }
    }
  }
}
