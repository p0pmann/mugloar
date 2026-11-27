import { expect, test } from "vitest";
import { AdType } from "./ad-type";
import { estimateReputationAfterSuccess } from "./reputation";

test("reputation estimate follows measured changes of successful jobs", () => {
  const start = { people: 0, state: -10, underworld: 0 };
  expect(estimateReputationAfterSuccess(start, AdType.StealAndShare)).toEqual({
    people: 1,
    state: -12,
    underworld: 0,
  });
  expect(estimateReputationAfterSuccess(start, AdType.Defend)).toEqual(start);
});
