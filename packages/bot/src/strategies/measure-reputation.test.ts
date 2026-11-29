import { expect, test } from "vitest";
import { decide } from "../action";
import { easy, memoryAfter, testSituation } from "../test-fixtures";
import { MEASURE_REPUTATION_STRATEGY } from "./measure-reputation";

test("checks reputation after every attempt, even at one life", () => {
  const attempted = memoryAfter((memory) => memory.solved(easy, true));
  expect(
    decide(MEASURE_REPUTATION_STRATEGY, testSituation({ lives: 1, gold: 400 }, [easy], attempted)),
  ).toEqual({
    rule: "when(reputationMayHaveChanged).checkReputation()",
    action: { kind: "checkReputation" },
  });
});

test("plays like the default strategy once reputation is checked", () => {
  expect(decide(MEASURE_REPUTATION_STRATEGY, testSituation({ score: 1000 }, [easy]))).toEqual({
    rule: "always.solve(mostValuableJob)",
    action: { kind: "solve", message: easy },
  });
});
