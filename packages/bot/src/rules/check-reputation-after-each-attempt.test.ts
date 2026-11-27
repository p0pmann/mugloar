import { expect, test } from "vitest";
import { attemptedOnce, checkedAfterAttempt, easy, testSituation } from "../test-fixtures";
import { checkReputationAfterEachAttempt } from "./check-reputation-after-each-attempt";

test("checks only after an unchecked attempt", () => {
  expect(checkReputationAfterEachAttempt(testSituation({}, [easy], attemptedOnce()))).toEqual({
    kind: "checkReputation",
  });
  expect(checkReputationAfterEachAttempt(testSituation({}, [easy]))).toBeUndefined();
  expect(
    checkReputationAfterEachAttempt(testSituation({}, [easy], checkedAfterAttempt())),
  ).toBeUndefined();
});
