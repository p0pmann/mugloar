import { expect, test } from "vitest";
import { gamble, testSituation, unattemptable } from "../test-fixtures";
import { waitWhenNothingAttemptable } from "./wait-when-nothing-attemptable";

test("waits only when nothing is attemptable", () => {
  expect(waitWhenNothingAttemptable(testSituation({}, unattemptable))).toEqual({ kind: "wait" });
  expect(waitWhenNothingAttemptable(testSituation({}, [gamble]))).toBeUndefined();
});
