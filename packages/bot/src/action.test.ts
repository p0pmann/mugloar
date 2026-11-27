import { expect, test } from "vitest";
import { decide } from "./action";
import { DEFAULT_STRATEGY } from "./strategies";
import { testSituation } from "./test-fixtures";

test("decide uses the first rule that returns an action", () => {
  const situation = testSituation();
  expect(
    decide(
      [() => undefined, () => ({ kind: "wait" }), () => ({ kind: "checkReputation" })],
      situation,
    ).action,
  ).toEqual({ kind: "wait" });
});

test("decide fails loudly when no rule in the strategy applies", () => {
  expect(() => decide([], testSituation({ turn: 7 }))).toThrow(
    "No rule in the strategy applies on turn 7 with 0 ads",
  );
});

test("the default strategy has an action for an empty board", () => {
  expect(decide(DEFAULT_STRATEGY, testSituation())).toEqual({
    rule: "waitWhenNothingAttemptable",
    action: { kind: "wait" },
  });
});
