import { expect, test } from "vitest";
import { isDiamondSteal, isHopeless, isSteal, riskRank } from "./ads";
import { testMessage } from "./test-fixtures";

test("isSteal detects steal jobs", () => {
  expect(
    isSteal(testMessage({ message: "Steal super awesome diamond cat from Tanu Eccleston" })),
  ).toBe(true);
  expect(isSteal(testMessage({ message: "Steal potatoes from Juanita Stidolph" }))).toBe(true);
  expect(
    isSteal(testMessage({ message: "Help defending plains in Whitetown from the intruders" })),
  ).toBe(false);
});

test("only the diamond heist counts as a diamond steal", () => {
  expect(
    isDiamondSteal(testMessage({ message: "Steal super awesome diamond cat from Tanu" })),
  ).toBe(true);
  expect(isDiamondSteal(testMessage({ message: "Steal potatoes from Juanita Stidolph" }))).toBe(
    false,
  );
});

test("an unknown probability label counts as impossible", () => {
  expect(riskRank("Never seen before")).toBe(riskRank("Impossible"));
  expect(isHopeless(testMessage({ probability: "Never seen before" }))).toBe(true);
});
