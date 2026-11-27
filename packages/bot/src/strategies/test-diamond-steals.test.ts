import { expect, test } from "vitest";
import { decide } from "../action";
import { diamond, easy, testSituation } from "../test-fixtures";
import { TEST_DIAMOND_STEALS_STRATEGY } from "./test-diamond-steals";

test("goes for a diamond steal as soon as one appears at neutral reputation", () => {
  expect(decide(TEST_DIAMOND_STEALS_STRATEGY, testSituation({}, [easy, diamond]))).toEqual({
    rule: "stealDiamondAtNeutralReputation",
    action: { kind: "solve", message: diamond },
  });
});
