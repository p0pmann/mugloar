import { BotMemory } from "@mugloar/bot/memory";
import { beforeEach, expect, test } from "vitest";
import type { JournalEntry } from "../game/journal";
import { isOver, JOURNAL_LIMIT, parsePersistedGame, useGameStore } from "./game";

const game = { gameId: "g1", lives: 3, gold: 0, level: 0, score: 0, highScore: 0, turn: 0 };

const entry = (turn: number): JournalEntry => ({
  id: `${turn}`,
  turn,
  actor: "you",
  outcome: "success",
  title: "Solved",
  detail: "",
});

beforeEach(() => useGameStore.getState().abandon());

test("starting a game clears the previous journal and reputation", () => {
  useGameStore.getState().started(game);
  useGameStore.getState().played({ ...game, turn: 1 }, entry(1), new BotMemory().snapshot());
  useGameStore.getState().measuredReputation({ people: 1, state: 0, underworld: 0, turn: 1 });

  useGameStore.getState().started({ ...game, gameId: "g2" });

  expect(useGameStore.getState()).toMatchObject({
    game: { gameId: "g2" },
    journal: [],
    reputation: null,
  });
});

test("keeps the newest journal entries first, up to the limit", () => {
  useGameStore.getState().started(game);
  for (let turn = 1; turn <= JOURNAL_LIMIT + 5; turn++) {
    useGameStore.getState().played({ ...game, turn }, entry(turn), new BotMemory().snapshot());
  }

  const { journal, game: current } = useGameStore.getState();
  expect(journal).toHaveLength(JOURNAL_LIMIT);
  expect(journal[0]?.turn).toBe(JOURNAL_LIMIT + 5);
  expect(current?.turn).toBe(JOURNAL_LIMIT + 5);
});

test("discards corrupted persisted games", () => {
  expect(parsePersistedGame({ game: { gameId: 1 }, journal: [], reputation: null })).toEqual({
    game: null,
    journal: [],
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
  useGameStore.getState().played({ ...game, turn: 1 }, entry(1), memory.snapshot());

  const persisted = JSON.parse(sessionStorage.getItem("mugloar-game") ?? "{}").state;
  const restored = parsePersistedGame(persisted);

  expect(restored.memory?.estimatedReputation).toEqual({ people: 2, state: -1, underworld: 0.5 });
});

test("drops a corrupted memory but keeps the game", () => {
  const restored = parsePersistedGame({
    game,
    journal: [],
    reputation: null,
    memory: { nope: true },
  });

  expect(restored.game).toEqual(game);
  expect(restored.memory).toBeNull();
});
