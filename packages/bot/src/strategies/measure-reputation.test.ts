import { expect, test } from "vitest";
import { testMessage } from "@mugloar/game/test-fixtures";
import { decide } from "../action";
import { memoryAfter, testSituation } from "../test-fixtures";
import { MEASURE_REPUTATION_STRATEGY } from "./measure-reputation";

const easy = testMessage({ probability: "Piece of cake", expiresIn: 5 });

test("checks reputation after every attempt, even at one life", () => {
  const attempted = memoryAfter((memory) => memory.solved(easy, true));
  expect(
    decide(MEASURE_REPUTATION_STRATEGY, testSituation({ lives: 1, gold: 400 }, [easy], attempted)),
  ).toEqual({ rule: "checkReputationAfterEachAttempt", action: { kind: "checkReputation" } });
});

test("plays like the default strategy once reputation is checked", () => {
  expect(decide(MEASURE_REPUTATION_STRATEGY, testSituation({}, [easy]))).toEqual({
    rule: "solveSafest",
    action: { kind: "solve", message: easy },
  });
});
