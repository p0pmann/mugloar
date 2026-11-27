import { expect, test } from "vitest";
import { diamond, gamble, impossible, memoryAfter, testSituation } from "../test-fixtures";
import {
  endGameAfterWaitingTooLong,
  MAX_CONSECUTIVE_WAITS,
} from "./end-game-after-waiting-too-long";

const waitedTooLong = () =>
  memoryAfter((memory) => {
    for (let wait = 0; wait < MAX_CONSECUTIVE_WAITS; wait++) {
      memory.waited(memory.estimatedReputation);
    }
  });

test("attempts the least dangerous ad, even impossible ones, once it waited too long", () => {
  expect(endGameAfterWaitingTooLong(testSituation({}, [impossible], waitedTooLong()))).toEqual({
    kind: "solve",
    message: impossible,
  });
  expect(
    endGameAfterWaitingTooLong(testSituation({}, [impossible, gamble], waitedTooLong())),
  ).toEqual({ kind: "solve", message: gamble });
});

test("keeps ending the game after an attempt", () => {
  const attemptedAfterWaiting = waitedTooLong();
  attemptedAfterWaiting.solved(diamond, false);
  expect(endGameAfterWaitingTooLong(testSituation({}, [diamond], attemptedAfterWaiting))).toEqual({
    kind: "solve",
    message: diamond,
  });
});

test("does nothing before waiting too long or on an empty board", () => {
  expect(endGameAfterWaitingTooLong(testSituation({}, [impossible]))).toBeUndefined();
  expect(endGameAfterWaitingTooLong(testSituation({}, [], waitedTooLong()))).toBeUndefined();
});
