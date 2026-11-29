import { expect, test } from "vitest";
import { testMessage } from "@mugloar/game/test-fixtures";
import * as conditions from "./conditions";
import {
  atOneLife,
  atMostTwoLives,
  MAX_CONSECUTIVE_WAITS,
  nextFailureEndsGame,
  noNegativeReputation,
  nothingAttemptable,
  realJobWaiting,
  reputationMayHaveChanged,
  safeJobExpiresNow,
  safestJobIsHopeless,
  shoppedSinceLastAttempt,
  tooStrongForCheapUpgrades,
  sureThingWaiting,
  waitedTooLong,
} from "./conditions";
import {
  attemptedOnce,
  checkedAfterAttempt,
  easy,
  easyExpiring,
  gamble,
  hopeless,
  memoryAfter,
  potion,
  testSituation,
  unattemptable,
} from "./test-fixtures";

const stealAndShare = testMessage({
  adId: "share",
  message: "Steal pot delivery to Shinobu Giffard and share some of the profits with the people.",
});
const reputationOf = (state: number) =>
  memoryAfter((memory) => memory.checkedReputation({ people: 0, state, underworld: 0 }));

test("lives and level conditions", () => {
  expect(atOneLife(testSituation({ lives: 1 }))).toBe(true);
  expect(atOneLife(testSituation({ lives: 2 }))).toBe(false);
  expect(atMostTwoLives(testSituation({ lives: 2 }))).toBe(true);
  expect(atMostTwoLives(testSituation({ lives: 3 }))).toBe(false);
  expect(tooStrongForCheapUpgrades(testSituation({ level: 40 }))).toBe(true);
  expect(tooStrongForCheapUpgrades(testSituation({ level: 39 }))).toBe(false);
});

test("the next failure ends the game at one life without gold for a potion", () => {
  expect(nextFailureEndsGame(testSituation({ lives: 1, gold: 49 }))).toBe(true);
  expect(nextFailureEndsGame(testSituation({ lives: 1, gold: 50 }))).toBe(false);
  expect(nextFailureEndsGame(testSituation({ lives: 2, gold: 0 }))).toBe(false);
});

test("reputation may have changed after an attempt until it is checked", () => {
  expect(reputationMayHaveChanged(testSituation({}, [], attemptedOnce()))).toBe(true);
  expect(reputationMayHaveChanged(testSituation({}, [], checkedAfterAttempt()))).toBe(false);
  expect(reputationMayHaveChanged(testSituation())).toBe(false);
});

test("no negative reputation", () => {
  expect(noNegativeReputation(testSituation())).toBe(true);
  expect(noNegativeReputation(testSituation({}, [], reputationOf(-2)))).toBe(false);
});

test("waited too long stays true after later attempts", () => {
  const waited = memoryAfter((memory) => {
    for (let wait = 0; wait < MAX_CONSECUTIVE_WAITS; wait++) {
      memory.waited(memory.estimatedReputation);
    }
    memory.solved(gamble, false);
  });
  expect(waitedTooLong(testSituation({}, [], waited))).toBe(true);
  expect(waitedTooLong(testSituation())).toBe(false);
});

test("shopped since the last attempt", () => {
  const shopped = memoryAfter((memory) => memory.bought(potion, true));
  expect(shoppedSinceLastAttempt(testSituation({}, [], shopped))).toBe(true);
  expect(shoppedSinceLastAttempt(testSituation())).toBe(false);
});

test("nothing is attemptable on impossible jobs, diamond steals and jobs that spring the trap", () => {
  expect(nothingAttemptable(testSituation({}, unattemptable))).toBe(true);
  expect(nothingAttemptable(testSituation({}, [gamble]))).toBe(false);
  expect(nothingAttemptable(testSituation({}, [stealAndShare], reputationOf(-8)))).toBe(true);
});

test("a safe job expires now only for simple jobs in their last turn", () => {
  expect(safeJobExpiresNow(testSituation({}, [easyExpiring]))).toBe(true);
  expect(safeJobExpiresNow(testSituation({}, [easy]))).toBe(false);
  expect(safeJobExpiresNow(testSituation({}, [{ ...gamble, expiresIn: 1 }]))).toBe(false);
});

test("the safest job is hopeless or a real job is waiting, never both", () => {
  expect(safestJobIsHopeless(testSituation({}, [hopeless]))).toBe(true);
  expect(realJobWaiting(testSituation({}, [hopeless]))).toBe(false);
  expect(safestJobIsHopeless(testSituation({}, [hopeless, gamble]))).toBe(false);
  expect(realJobWaiting(testSituation({}, [hopeless, gamble]))).toBe(true);
  expect(safestJobIsHopeless(testSituation())).toBe(false);
  expect(realJobWaiting(testSituation())).toBe(false);
});

test("a sure thing is waiting only when one can be attempted", () => {
  const sureThing = testMessage({ adId: "sure", probability: "Sure thing" });
  const diamondSureThing = testMessage({
    adId: "diamond",
    probability: "Sure thing",
    message: "Steal super awesome diamond cat from Tanu Eccleston",
  });
  expect(sureThingWaiting(testSituation({}, [easy, sureThing]))).toBe(true);
  expect(sureThingWaiting(testSituation({}, [easy, diamondSureThing]))).toBe(false);
});

test("every condition is named after its export, so logs show which one held", () => {
  for (const [exported, value] of Object.entries(conditions)) {
    if (typeof value === "function") expect(value.name).toBe(exported);
  }
});
