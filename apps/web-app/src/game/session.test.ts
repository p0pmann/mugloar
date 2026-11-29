import { BotMemory } from "@mugloar/bot/memory";
import { beforeEach, expect, test } from "vitest";
import { useGameStore } from "../stores/game";
import { sessionFor, startSession } from "./session";

const game = { gameId: "g1", lives: 3, gold: 0, level: 0, score: 0, highScore: 0, turn: 4 };

const journalEntry = {
  id: "4",
  turn: 4,
  actor: "bot" as const,
  outcome: "info" as const,
  title: "Investigated reputation",
  detail: "",
};

beforeEach(() => useGameStore.getState().abandon());

test("a resumed session restores the bot's saved memory", () => {
  const memory = new BotMemory();
  memory.checkedReputation({ people: 3, state: 1, underworld: -1 });
  useGameStore.getState().started(game);
  useGameStore.getState().played(game, journalEntry, memory.snapshot());

  const resumed = sessionFor({ ...game, gameId: "g1" });

  expect(resumed.memory.estimatedReputation).toEqual({ people: 3, state: 1, underworld: -1 });
});

test("a new game starts with a blank memory", () => {
  const memory = new BotMemory();
  memory.checkedReputation({ people: 3, state: 1, underworld: -1 });
  useGameStore.getState().played(game, journalEntry, memory.snapshot());

  useGameStore.getState().started({ ...game, gameId: "g2" });
  const fresh = startSession({ ...game, gameId: "g2" });

  expect(fresh.memory.estimatedReputation).toEqual({ people: 0, state: 0, underworld: 0 });
});
