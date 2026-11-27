import { expect, test } from "vitest";
import { testMessage } from "@mugloar/game/test-fixtures";
import { easyExpiring, hopeless, memoryAfter, potion, testSituation } from "../test-fixtures";
import { buyPotionInsteadOfSingleLevelUpgrade } from "./buy-potion-instead-of-single-level-upgrade";

const gamble = testMessage({ adId: "gamble", probability: "Gamble" });

test("from level 40 buys a potion once per attempt while a real job waits", () => {
  expect(
    buyPotionInsteadOfSingleLevelUpgrade(testSituation({ level: 40, gold: 200 }, [gamble])),
  ).toEqual({ kind: "buy", item: potion });
  const shopped = memoryAfter((memory) => memory.bought(potion, true));
  expect(
    buyPotionInsteadOfSingleLevelUpgrade(
      testSituation({ level: 40, gold: 200 }, [gamble], shopped),
    ),
  ).toBeUndefined();
});

test("buys no potion below level 40, for hopeless jobs, without gold or when a simple task expires", () => {
  expect(
    buyPotionInsteadOfSingleLevelUpgrade(testSituation({ level: 39, gold: 200 }, [gamble])),
  ).toBeUndefined();
  expect(
    buyPotionInsteadOfSingleLevelUpgrade(testSituation({ level: 40, gold: 200 }, [hopeless])),
  ).toBeUndefined();
  expect(
    buyPotionInsteadOfSingleLevelUpgrade(testSituation({ level: 40, gold: 49 }, [gamble])),
  ).toBeUndefined();
  expect(
    buyPotionInsteadOfSingleLevelUpgrade(
      testSituation({ level: 40, gold: 200 }, [gamble, easyExpiring]),
    ),
  ).toBeUndefined();
});
