import { expect, test } from "vitest";
import { isDiamondSteal, isHopeless, isSteal, successChanceOf } from "./ads";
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

test("labels are ordered the way levelling up moves them, safest first", () => {
  const safestFirst = [
    "Sure thing",
    "Piece of cake",
    "Walk in the park",
    "Quite likely",
    "Hmmm....",
    "Gamble",
    "Risky",
    "Rather detrimental",
    "Playing with fire",
    "Suicide mission",
    "Impossible",
  ];
  const chances = safestFirst.map(successChanceOf);
  expect(chances).toEqual(chances.toSorted((a, b) => b - a));
});

test("an unknown probability label has no chance of success", () => {
  expect(successChanceOf("Never seen before")).toBe(0);
  expect(isHopeless(testMessage({ probability: "Never seen before" }))).toBe(true);
  expect(isHopeless(testMessage({ probability: "Suicide mission" }))).toBe(true);
  expect(isHopeless(testMessage({ probability: "Playing with fire" }))).toBe(false);
});
