import { expect, test } from "vitest";
import { potion, testSituation } from "../test-fixtures";
import { buyPotionAtOneLife } from "./buy-potion-at-one-life";

test("buys a potion at one life when affordable", () => {
  expect(buyPotionAtOneLife(testSituation({ lives: 1, gold: 50 }))).toEqual({
    kind: "buy",
    item: potion,
  });
});

test("does nothing with more lives or too little gold", () => {
  expect(buyPotionAtOneLife(testSituation({ lives: 2, gold: 500 }))).toBeUndefined();
  expect(buyPotionAtOneLife(testSituation({ lives: 1, gold: 49 }))).toBeUndefined();
});
