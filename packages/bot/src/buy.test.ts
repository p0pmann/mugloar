import { expect, test } from "vitest";
import { clawSharpening, memoryAfter, potion, testSituation } from "./test-fixtures";
import { buy, buyUpgrade } from "./buy";

test("buys nothing more after a purchase failed until the next attempt", () => {
  const failed = memoryAfter((memory) => memory.bought(potion, false));
  expect(buy(testSituation({ gold: 350 }, [], failed), potion)).toBeUndefined();
  expect(buyUpgrade(testSituation({ gold: 350 }, [], failed), "leastGold")).toBeUndefined();
});

test("buys the picked upgrade", () => {
  expect(buyUpgrade(testSituation({ gold: 150 }), "leastGold")).toEqual({
    kind: "buy",
    item: clawSharpening,
  });
});
