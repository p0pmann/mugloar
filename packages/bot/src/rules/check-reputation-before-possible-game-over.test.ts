import { expect, test } from "vitest";
import { attemptedOnce, checkedAfterAttempt, easy, testSituation } from "../test-fixtures";
import { checkReputationBeforePossibleGameOver } from "./check-reputation-before-possible-game-over";

test("checks reputation when the next failure would end the game", () => {
  expect(
    checkReputationBeforePossibleGameOver(
      testSituation({ lives: 1, gold: 49 }, [easy], attemptedOnce()),
    ),
  ).toEqual({ kind: "checkReputation" });
});

test("does not check with lives to spare, gold for a potion or a fresh check", () => {
  expect(
    checkReputationBeforePossibleGameOver(
      testSituation({ lives: 2, gold: 0 }, [easy], attemptedOnce()),
    ),
  ).toBeUndefined();
  expect(
    checkReputationBeforePossibleGameOver(
      testSituation({ lives: 1, gold: 50 }, [easy], attemptedOnce()),
    ),
  ).toBeUndefined();
  expect(
    checkReputationBeforePossibleGameOver(
      testSituation({ lives: 1, gold: 0 }, [easy], checkedAfterAttempt()),
    ),
  ).toBeUndefined();
});
