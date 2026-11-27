import { expect, test } from "vitest";
import { diamond, gamble, impossible, testSituation } from "../test-fixtures";
import { solveSafest } from "./solve-safest";

test("never picks impossible jobs or diamond steals", () => {
  expect(solveSafest(testSituation({}, [impossible, diamond, gamble]))).toEqual({
    kind: "solve",
    message: gamble,
  });
  expect(solveSafest(testSituation({}, [impossible, diamond]))).toBeUndefined();
});
