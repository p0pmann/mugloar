import { expect, test } from "vitest";
import { testMessage } from "@mugloar/game/test-fixtures";
import {
  aboutToSteal,
  atOneLife,
  levelAtLeast,
  MAX_CONSECUTIVE_WAITS,
  nextFailureEndsGame,
  noNegativeReputation,
  nothingAttemptable,
  realJobWaiting,
  reputationMayHaveChanged,
  safeJobExpiresNow,
  safestJobIsHopeless,
  safestJobOutlastsACheck,
  shoppedSinceLastAttempt,
  waitedTooLong,
} from "./conditions";
import {
  attemptedOnce,
  checkedAfterAttempt,
  easy,
  easyExpiring,
  gamble,
  hopeless,
  longSteal,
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
  expect(atOneLife.holds(testSituation({ lives: 1 }))).toBe(true);
  expect(atOneLife.holds(testSituation({ lives: 2 }))).toBe(false);
  expect(levelAtLeast(40).name).toBe("levelAtLeast(40)");
  expect(levelAtLeast(40).holds(testSituation({ level: 40 }))).toBe(true);
  expect(levelAtLeast(40).holds(testSituation({ level: 39 }))).toBe(false);
});

test("the next failure ends the game at one life without gold for a potion", () => {
  expect(nextFailureEndsGame.holds(testSituation({ lives: 1, gold: 49 }))).toBe(true);
  expect(nextFailureEndsGame.holds(testSituation({ lives: 1, gold: 50 }))).toBe(false);
  expect(nextFailureEndsGame.holds(testSituation({ lives: 2, gold: 0 }))).toBe(false);
});

test("reputation may have changed after an attempt until it is checked", () => {
  expect(reputationMayHaveChanged.holds(testSituation({}, [], attemptedOnce()))).toBe(true);
  expect(reputationMayHaveChanged.holds(testSituation({}, [], checkedAfterAttempt()))).toBe(false);
  expect(reputationMayHaveChanged.holds(testSituation())).toBe(false);
});

test("no negative reputation", () => {
  expect(noNegativeReputation.holds(testSituation())).toBe(true);
  expect(noNegativeReputation.holds(testSituation({}, [], reputationOf(-2)))).toBe(false);
});

test("waited too long stays true after later attempts", () => {
  const waited = memoryAfter((memory) => {
    for (let wait = 0; wait < MAX_CONSECUTIVE_WAITS; wait++) {
      memory.waited(memory.estimatedReputation);
    }
    memory.solved(gamble, false);
  });
  expect(waitedTooLong.holds(testSituation({}, [], waited))).toBe(true);
  expect(waitedTooLong.holds(testSituation())).toBe(false);
});

test("shopped since the last attempt", () => {
  const shopped = memoryAfter((memory) => memory.bought(potion, true));
  expect(shoppedSinceLastAttempt.holds(testSituation({}, [], shopped))).toBe(true);
  expect(shoppedSinceLastAttempt.holds(testSituation())).toBe(false);
});

test("nothing is attemptable on impossible jobs, diamond steals and jobs that spring the trap", () => {
  expect(nothingAttemptable.holds(testSituation({}, unattemptable))).toBe(true);
  expect(nothingAttemptable.holds(testSituation({}, [gamble]))).toBe(false);
  expect(nothingAttemptable.holds(testSituation({}, [stealAndShare], reputationOf(-8)))).toBe(true);
});

test("a safe job expires now only for simple jobs in their last turn", () => {
  expect(safeJobExpiresNow.holds(testSituation({}, [easyExpiring]))).toBe(true);
  expect(safeJobExpiresNow.holds(testSituation({}, [easy]))).toBe(false);
  expect(safeJobExpiresNow.holds(testSituation({}, [{ ...gamble, expiresIn: 1 }]))).toBe(false);
});

test("the safest job is hopeless or a real job is waiting, never both", () => {
  expect(safestJobIsHopeless.holds(testSituation({}, [hopeless]))).toBe(true);
  expect(realJobWaiting.holds(testSituation({}, [hopeless]))).toBe(false);
  expect(safestJobIsHopeless.holds(testSituation({}, [hopeless, gamble]))).toBe(false);
  expect(realJobWaiting.holds(testSituation({}, [hopeless, gamble]))).toBe(true);
  expect(safestJobIsHopeless.holds(testSituation())).toBe(false);
  expect(realJobWaiting.holds(testSituation())).toBe(false);
});

test("about to steal a job that outlasts a reputation check", () => {
  expect(aboutToSteal.holds(testSituation({}, [longSteal]))).toBe(true);
  expect(aboutToSteal.holds(testSituation({}, [easy]))).toBe(false);
  expect(safestJobOutlastsACheck.holds(testSituation({}, [longSteal]))).toBe(true);
  expect(safestJobOutlastsACheck.holds(testSituation({}, [{ ...longSteal, expiresIn: 1 }]))).toBe(
    false,
  );
});
