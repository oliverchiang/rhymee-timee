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

type RoundEndCallback = (
  roomCode: string,
  winnerId: string | null,
  winnerNickname: string | null,
  winningRhyme: string | null,
  scores: Score[],
  exampleAnswer: string | null
) => void;

type NewRoundCallback = (
  roomCode: string,
  roundNumber: number,
  clueWord: string,
  endsAt: number
) => void;

type GameOverCallback = (
  roomCode: string,
  finalScores: Score[],
  winnerId: string
) => void;

export class GameManager {
  private rooms = new Map<string, Room>();

  onRoundEnd: RoundEndCallback = () => {};
  onNewRound: NewRoundCallback = () => {};
  onGameOver: GameOverCallback = () => {};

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

  createRoom(hostSocketId: string, nickname: string, difficulty: Difficulty = 'medium'): { code: string; player: Player } {
    const code = this.generateCode();
    const player: Player = {
      id: hostSocketId,
      nickname,
      seatIndex: 0,
      score: 0,
      isHost: true,
    };

    const room: Room = {
      code,
      state: 'lobby',
      difficulty,
      players: new Map([[hostSocketId, player]]),
      currentWord: null,
      roundNumber: 0,
      totalRounds: TOTAL_ROUNDS,
      roundTimer: null,
      roundEndTimer: null,
      roundWinner: null,
      validRhymes: null,
      usedWords: new Set(),
    };

    this.rooms.set(code, room);
    return { code, player };
  }

  joinRoom(
    code: string,
    socketId: string,
    nickname: string
  ): { room: Room; player: Player } | { error: string } {
    const room = this.rooms.get(code.toUpperCase());
    if (!room) return { error: 'Room not found' };
    if (room.state !== 'lobby') return { error: 'Game already in progress' };
    if (room.players.size >= MAX_PLAYERS) return { error: 'Room is full' };

    const takenSeats = new Set([...room.players.values()].map((p) => p.seatIndex));
    let seatIndex = 0;
    while (takenSeats.has(seatIndex)) seatIndex++;

    const player: Player = {
      id: socketId,
      nickname,
      seatIndex,
      score: 0,
      isHost: false,
    };

    room.players.set(socketId, player);
    return { room, player };
  }

  getRoom(code: string): Room | undefined {
    return this.rooms.get(code.toUpperCase());
  }

  rejoinRoom(
    code: string,
    oldSocketId: string,
    newSocketId: string
  ): Player | null {
    const room = this.rooms.get(code.toUpperCase());
    if (!room) return null;

    const player = room.players.get(oldSocketId);
    if (player) {
      room.players.delete(oldSocketId);
      player.id = newSocketId;
      room.players.set(newSocketId, player);
      return player;
    }

    return null;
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
    // Pick a short, common-looking one
    const sorted = rhymes.filter(w => !w.includes(' ')).sort((a, b) => a.length - b.length);
    return sorted[0] ?? rhymes[0];
  }

  private async startNextRound(room: Room): Promise<void> {
    room.roundNumber++;
    room.state = 'playing';
    room.roundWinner = null;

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

    const endsAt = Date.now() + ROUND_TIME_MS;
    this.onNewRound(room.code, room.roundNumber, room.currentWord, endsAt);

    room.roundTimer = setTimeout(() => {
      this.handleRoundTimeout(room);
    }, ROUND_TIME_MS);
  }

  async submitGuess(
    code: string,
    socketId: string,
    guess: string
  ): Promise<{ valid: boolean; winner?: Player } | null> {
    const room = this.rooms.get(code);
    if (!room || room.state !== 'playing' || !room.validRhymes || !room.currentWord)
      return null;

    const valid = await isValidRhyme(guess, room.currentWord, room.validRhymes);
    if (!valid) return { valid: false };

    if (room.state !== 'playing') return null;

    const player = room.players.get(socketId);
    if (!player) return null;

    if (room.roundTimer) clearTimeout(room.roundTimer);
    player.score++;
    room.roundWinner = socketId;

    this.handleRoundEnd(room, socketId, player.nickname, guess.trim().toLowerCase());
    return { valid: true, winner: player };
  }

  private handleRoundTimeout(room: Room): void {
    console.log(`[timeout] room=${room.code} state=${room.state} round=${room.roundNumber}`);
    if (room.state !== 'playing') {
      console.log('[timeout] skipping — room not in playing state');
      return;
    }
    this.handleRoundEnd(room, null, null, null);
  }

  private handleRoundEnd(
    room: Room,
    winnerId: string | null,
    winnerNickname: string | null,
    winningRhyme: string | null
  ): void {
    room.state = 'round_end';

    // Get example answer before clearing cache
    const exampleAnswer = winnerId ? null : this.getExampleAnswer(room);

    if (room.currentWord) clearCache(room.currentWord);

    const scores = this.getScores(room);
    this.onRoundEnd(room.code, winnerId, winnerNickname, winningRhyme, scores, exampleAnswer);

    console.log(`[roundEnd] room=${room.code} round=${room.roundNumber}/${room.totalRounds} players=${room.players.size} winner=${winnerId}`);
    room.roundEndTimer = setTimeout(() => {
      console.log(`[nextRound] room=${room.code} round=${room.roundNumber}/${room.totalRounds} players=${room.players.size}`);
      if (room.roundNumber >= room.totalRounds) {
        this.handleGameOver(room);
      } else if (room.players.size >= MIN_PLAYERS_TO_START) {
        this.startNextRound(room);
      } else {
        this.handleGameOver(room);
      }
    }, ROUND_END_DELAY_MS);
  }

  private handleGameOver(room: Room): void {
    room.state = 'game_over';
    const scores = this.getScores(room);
    const winnerId = scores[0]?.id ?? '';
    this.onGameOver(room.code, scores, winnerId);
  }

  removePlayer(socketId: string): { room: Room; wasHost: boolean; newHost?: Player } | null {
    for (const room of this.rooms.values()) {
      const player = room.players.get(socketId);
      if (!player) continue;

      const wasHost = player.isHost;
      room.players.delete(socketId);

      if (room.players.size === 0) {
        if (room.roundTimer) clearTimeout(room.roundTimer);
        if (room.roundEndTimer) clearTimeout(room.roundEndTimer);
        this.rooms.delete(room.code);
        return null;
      }

      let newHost: Player | undefined;
      if (wasHost) {
        const first = [...room.players.values()][0];
        first.isHost = true;
        newHost = first;
      }

      if (room.state === 'playing' && room.players.size < MIN_PLAYERS_TO_START) {
        if (room.roundTimer) clearTimeout(room.roundTimer);
        if (room.roundEndTimer) clearTimeout(room.roundEndTimer);
        this.handleGameOver(room);
      }

      return { room, wasHost, newHost };
    }
    return null;
  }

  resetToLobby(code: string): boolean {
    const room = this.rooms.get(code);
    if (!room) return false;

    room.state = 'lobby';
    room.currentWord = null;
    room.roundNumber = 0;
    room.roundWinner = null;
    room.validRhymes = null;
    room.usedWords.clear();
    if (room.roundTimer) clearTimeout(room.roundTimer);
    if (room.roundEndTimer) clearTimeout(room.roundEndTimer);
    for (const p of room.players.values()) p.score = 0;

    return true;
  }
}
