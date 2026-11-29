import { expect, test } from "vitest";
import { AdType } from "@mugloar/game/ad-type";
import { Item } from "@mugloar/game/item";
import { testMessage } from "@mugloar/game/test-fixtures";
import { BotMemory } from "./memory";

const stealAndShare = testMessage({
  message: "Steal dog food from Tim and share some of the profits with the people",
});
const potion = new Item("hpot", "Healing potion", 50);

test("memory counts attempts per ad type and estimates reputation from successes", () => {
  const memory = new BotMemory();
  memory.solved(stealAndShare, true);
  memory.solved(stealAndShare, false);

  expect(memory.attemptsByAdType.get(AdType.StealAndShare)).toEqual({ attempts: 2, successes: 1 });
  expect(memory.estimatedReputation).toEqual({ people: 1, state: -2, underworld: 0 });
});

test("a reputation check overwrites the estimate", () => {
  const memory = new BotMemory();
  memory.solved(stealAndShare, true);
  memory.checkedReputation({ people: 5, state: 1, underworld: -1 });

  expect(memory.estimatedReputation).toEqual({ people: 5, state: 1, underworld: -1 });
});

test("an attempt resets what happened since the last attempt", () => {
  const memory = new BotMemory();
  memory.waited({ people: 0, state: 0, underworld: 0 });
  memory.bought(potion, false);
  memory.solved(stealAndShare, true);

  expect(memory).toMatchObject({
    consecutiveWaits: 0,
    shoppedSinceLastAttempt: false,
    purchaseFailedSinceLastAttempt: false,
    attemptedSinceReputationCheck: true,
  });
});

test("memory learns reputation changes from checks that follow a single attempt", () => {
  const memory = new BotMemory();
  memory.solved(stealAndShare, true);
  memory.checkedReputation({ people: 1, state: -2, underworld: 0 });

  expect(memory.attemptedSinceReputationCheck).toBe(false);
  expect(memory.reputationChanges.averageChangePerAttempt()).toEqual({
    "steal & share OK": { attempts: 1, people: 1, state: -2, underworld: 0 },
  });
});

test("the longest wait streak survives later attempts", () => {
  const memory = new BotMemory();
  memory.waited({ people: 0, state: 0, underworld: 0 });
  memory.waited({ people: 0, state: 0, underworld: 0 });
  memory.solved(stealAndShare, false);
  memory.waited({ people: 0, state: 0, underworld: 0 });

  expect(memory).toMatchObject({ consecutiveWaits: 1, longestWaitStreak: 2 });
});

test("only successful purchases are counted", () => {
  const memory = new BotMemory();
  memory.bought(potion, true);
  memory.bought(potion, false);

  expect(memory.itemsBought.get("hpot")).toBe(1);
});

test("memory survives a snapshot round trip", () => {
  const memory = new BotMemory();
  memory.solved(stealAndShare, true);
  memory.bought(potion, true);
  memory.checkedReputation({ people: 1, state: -2, underworld: 0 });
  memory.solved(stealAndShare, false);
  memory.waited({ people: 1, state: -2, underworld: 0 });

  const snapshot = JSON.parse(JSON.stringify(memory.snapshot()));
  const restored = BotMemory.fromSnapshot(snapshot);

  expect(restored.snapshot()).toEqual(memory.snapshot());
  expect(restored.itemsBought.get("hpot")).toBe(1);
  expect(restored.estimatedReputation).toEqual({ people: 1, state: -2, underworld: 0 });
  expect(restored.consecutiveWaits).toBe(1);
  expect(restored.reputationChanges.averageChangePerAttempt()).toEqual(
    memory.reputationChanges.averageChangePerAttempt(),
  );
});
