import { expect, test } from "vitest";
import { attemptedOnce, checkedAfterAttempt, longSteal, testSituation } from "../test-fixtures";
import { checkReputationBeforeLongSteal } from "./check-reputation-before-long-steal";

test("checks once before a steal that outlasts the check", () => {
  expect(checkReputationBeforeLongSteal(testSituation({}, [longSteal], attemptedOnce()))).toEqual({
    kind: "checkReputation",
  });
  expect(
    checkReputationBeforeLongSteal(testSituation({}, [longSteal], checkedAfterAttempt())),
  ).toBeUndefined();
  const expiring = { ...longSteal, expiresIn: 1 };
  expect(
    checkReputationBeforeLongSteal(testSituation({}, [expiring], attemptedOnce())),
  ).toBeUndefined();
});

test("trusts the neutral start before the first attempt", () => {
  expect(checkReputationBeforeLongSteal(testSituation({}, [longSteal]))).toBeUndefined();
});
