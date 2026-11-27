import { expect, test } from "vitest";
import { clawSharpening, gamble, testSituation, unattemptable } from "../test-fixtures";
import { upgradeWhenNothingAttemptable } from "./upgrade-when-nothing-attemptable";

test("upgrades when nothing is attemptable", () => {
  expect(upgradeWhenNothingAttemptable(testSituation({ gold: 150 }, unattemptable))).toEqual({
    kind: "buy",
    item: clawSharpening,
  });
});

test("does nothing while something is attemptable", () => {
  expect(upgradeWhenNothingAttemptable(testSituation({ gold: 150 }, [gamble]))).toBeUndefined();
});
