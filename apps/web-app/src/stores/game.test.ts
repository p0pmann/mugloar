import { BotMemory } from "@mugloar/bot/memory";
import { beforeEach, expect, test } from "vitest";
import { isOver, parsePersistedGame, useGameStore } from "./game";

const game = { gameId: "g1", lives: 3, gold: 0, level: 0, score: 0, highScore: 0, turn: 0 };

beforeEach(() => useGameStore.getState().abandon());

test("starting a game clears the previous reputation", () => {
  useGameStore.getState().started(game);
  useGameStore.getState().played({ ...game, turn: 1 }, new BotMemory().snapshot());
  useGameStore.getState().measuredReputation({ people: 1, state: 0, underworld: 0, turn: 1 });

  useGameStore.getState().started({ ...game, gameId: "g2" });

  expect(useGameStore.getState()).toMatchObject({
    game: { gameId: "g2" },
    reputation: null,
  });
});

test("discards corrupted persisted games", () => {
  expect(parsePersistedGame({ game: { gameId: 1 }, reputation: null })).toEqual({
    game: null,
    reputation: null,
    memory: null,
  });
});

test("a game is over when no lives are left", () => {
  expect(isOver({ ...game, lives: 0 })).toBe(true);
  expect(isOver(game)).toBe(false);
});

test("persists the bot's memory with the game", () => {
  const memory = new BotMemory();
  memory.checkedReputation({ people: 2, state: -1, underworld: 0.5 });
  useGameStore.getState().started(game);
  useGameStore.getState().played({ ...game, turn: 1 }, memory.snapshot());

  const persisted = JSON.parse(sessionStorage.getItem("mugloar-game") ?? "{}").state;
  const restored = parsePersistedGame(persisted);

  expect(restored.memory?.estimatedReputation).toEqual({ people: 2, state: -1, underworld: 0.5 });
});

test("drops a corrupted memory but keeps the game", () => {
  const restored = parsePersistedGame({
    game,
    reputation: null,
    memory: { nope: true },
  });

  expect(restored.game).toEqual(game);
  expect(restored.memory).toBeNull();
});
