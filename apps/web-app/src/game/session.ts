import { BotMemory } from "@mugloar/bot/memory";
import type { Game } from "@mugloar/game/api";
import { GameService } from "@mugloar/game/service";
import { gameApi } from "../lib/api";
import { useGameStore } from "../stores/game";

export interface GameSession {
  service: GameService;
  memory: BotMemory;
}

const sessions = new Map<string, GameSession>();

export function sessionFor(game: Game): GameSession {
  const existing = sessions.get(game.gameId);
  if (existing) return existing;
  const saved = useGameStore.getState();
  const snapshot = saved.game?.gameId === game.gameId ? saved.memory : null;
  const memory = snapshot ? BotMemory.fromSnapshot(snapshot) : new BotMemory();
  const session = { service: new GameService(gameApi, game), memory };
  sessions.set(game.gameId, session);
  return session;
}

export function startSession(game: Game): GameSession {
  sessions.clear();
  return sessionFor(game);
}
