import { expect, test } from "vitest";
import { decide } from "../action";
import { attemptedOnce, diamond, easy, memoryAfter, testSituation } from "../test-fixtures";
import { TEST_DIAMOND_STEALS_STRATEGY } from "./test-diamond-steals";

test("goes for a diamond steal as soon as one appears at neutral reputation", () => {
  expect(decide(TEST_DIAMOND_STEALS_STRATEGY, testSituation({}, [easy, diamond]))).toEqual({
    rule: "when(noNegativeReputation).solve(untestedDiamondSteal)",
    action: { kind: "solve", message: diamond },
  });
});

test("checks reputation first when it may have changed", () => {
  expect(
    decide(TEST_DIAMOND_STEALS_STRATEGY, testSituation({}, [easy, diamond], attemptedOnce())),
  ).toEqual({
    rule: "when(available(untestedDiamondSteal) and reputationMayHaveChanged).checkReputation()",
    action: { kind: "checkReputation" },
  });
});

test("leaves the diamond steal alone at negative reputation", () => {
  const badState = memoryAfter((memory) =>
    memory.checkedReputation({ people: 1, state: -2, underworld: 0 }),
  );
  expect(
    decide(TEST_DIAMOND_STEALS_STRATEGY, testSituation({}, [easy, diamond], badState)).action,
  ).toEqual({ kind: "solve", message: easy });
});
