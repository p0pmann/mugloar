import { expect, test } from "vitest";
import { solveJobRaisingPeopleReputation, solveSafest } from "../rules";
import { DEFAULT_STRATEGY } from "./default";
import { RAISE_PEOPLE_REPUTATION_STRATEGY } from "./raise-people-reputation";

test("is the default strategy with people reputation jobs preferred over the safest job", () => {
  const position = RAISE_PEOPLE_REPUTATION_STRATEGY.indexOf(solveJobRaisingPeopleReputation);
  expect(RAISE_PEOPLE_REPUTATION_STRATEGY[position + 1]).toBe(solveSafest);
  expect(
    RAISE_PEOPLE_REPUTATION_STRATEGY.filter((rule) => rule !== solveJobRaisingPeopleReputation),
  ).toEqual(DEFAULT_STRATEGY);
});
