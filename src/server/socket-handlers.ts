import { Server, Socket } from 'socket.io';
import { GameManager } from './game-manager';
import { MIN_PLAYERS_TO_START } from '../lib/constants';
import type { Difficulty } from '../lib/words';

export function registerSocketHandlers(io: Server): void {
  const gm = new GameManager();

  gm.onNewRound = (roomCode, roundNumber, clueWord, endsAt) => {
    io.to(roomCode).emit('new_round', { roundNumber, clueWord, endsAt });
  };

  gm.onRoundEnd = (roomCode, winnerId, winnerNickname, winningRhyme, scores, exampleAnswer) => {
    io.to(roomCode).emit('round_end', {
      winnerId,
      winnerNickname,
      winningRhyme,
      scores,
      exampleAnswer,
    });
  };

  gm.onGameOver = (roomCode, finalScores, winnerId) => {
    io.to(roomCode).emit('game_over', { finalScores, winnerId });
  };

  io.on('connection', (socket: Socket) => {
    console.log(`[Socket] Connected: ${socket.id}`);

    socket.on('create_room', ({ nickname, difficulty }: { nickname: string; difficulty?: string }) => {
      console.log(`[create_room] nickname=${nickname}, difficulty=${difficulty}, socket.id=${socket.id}`);
      const diff = (difficulty === 'easy' || difficulty === 'medium' || difficulty === 'hard') ? difficulty : 'medium';
      const { code, player } = gm.createRoom(socket.id, nickname, diff);
      socket.join(code);
      socket.data.roomCode = code;
      const room = gm.getRoom(code)!;
      console.log(`[create_room] SUCCESS room=${code}`);
      socket.emit('room_created', { roomCode: code, player, difficulty: room.difficulty });
    });

    socket.on('join_room', ({ roomCode, nickname }: { roomCode: string; nickname: string }) => {
      const result = gm.joinRoom(roomCode, socket.id, nickname);
      if ('error' in result) {
        socket.emit('join_error', { message: result.error });
        return;
      }

      socket.join(result.room.code);
      socket.data.roomCode = result.room.code;

      const players = gm.getPlayersArray(result.room);
      socket.emit('room_joined', { roomCode: result.room.code, player: result.player, difficulty: result.room.difficulty });
      io.to(result.room.code).emit('player_joined', { players });
    });

    socket.on('rejoin_room', ({ roomCode, oldPlayerId }: { roomCode: string; oldPlayerId: string }) => {
      const player = gm.rejoinRoom(roomCode, oldPlayerId, socket.id);
      if (!player) {
        socket.emit('join_error', { message: 'Could not rejoin room' });
        return;
      }

      socket.join(roomCode);
      socket.data.roomCode = roomCode;

      socket.emit('rejoin_success', { playerId: socket.id });
      const room = gm.getRoom(roomCode)!;
      const players = gm.getPlayersArray(room);
      io.to(roomCode).emit('player_joined', { players });
    });

    socket.on('start_game', ({ roomCode }: { roomCode: string }) => {
      const room = gm.getRoom(roomCode);
      if (!room) return;

      const player = room.players.get(socket.id);
      if (!player?.isHost) return;
      if (room.players.size < MIN_PLAYERS_TO_START) return;

      io.to(roomCode).emit('game_started', { totalRounds: room.totalRounds });
      gm.startGame(roomCode);
    });

    socket.on('submit_guess', async ({ roomCode, guess }: { roomCode: string; guess: string }) => {
      const result = await gm.submitGuess(roomCode, socket.id, guess);
      if (!result) return;

      if (!result.valid) {
        socket.emit('guess_result', { valid: false, message: 'Not a valid rhyme!' });
      }
    });

    socket.on('play_again', ({ roomCode }: { roomCode: string }) => {
      const room = gm.getRoom(roomCode);
      if (!room) return;

      const player = room.players.get(socket.id);
      if (!player?.isHost) return;

      gm.resetToLobby(roomCode);
      const players = gm.getPlayersArray(room);
      io.to(roomCode).emit('back_to_lobby', { players });
    });

    socket.on('disconnect', () => {
      console.log(`[Socket] Disconnected: ${socket.id}`);
      const result = gm.removePlayer(socket.id);
      if (!result) return;

      const players = gm.getPlayersArray(result.room);
      io.to(result.room.code).emit('player_left', {
        players,
        newHostId: result.newHost?.id ?? null,
      });
    });
  });
}
