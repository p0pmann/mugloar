import { expect, test } from "vitest";
import { Shop } from "@mugloar/game/shop";
import { testMessage } from "@mugloar/game/test-fixtures";
import { memoryAfter, testSituation } from "./test-fixtures";
import {
  attemptable,
  nothingAttemptable,
  pickSafest,
  pickUpgradeKeepingPotionMoney,
  safestAttemptable,
} from "./choices";

test("pickSafest prefers the safest label, then the highest reward", () => {
  const ads = [
    testMessage({ adId: "gamble", probability: "Gamble", reward: 100 }),
    testMessage({ adId: "cake-low", probability: "Piece of cake", reward: 5 }),
    testMessage({ adId: "cake-high", probability: "Piece of cake", reward: 30 }),
    testMessage({ adId: "unknown", probability: "Never seen before", reward: 500 }),
  ];
  expect(pickSafest(ads)?.adId).toBe("cake-high");
  expect(pickSafest([ads[3]!, ads[0]!])?.adId).toBe("gamble");
  expect(pickSafest([])).toBeUndefined();
});

const shop = Shop.from([
  { id: "hpot", name: "Healing potion", cost: 50 },
  { id: "cs", name: "Claw Sharpening", cost: 100 },
  { id: "gas", name: "Gasoline", cost: 100 },
  { id: "ch", name: "Claw Honing", cost: 300 },
]);
const nothingBought = new Map<string, number>();

test("least-gold upgrades keep potion money, cheapest and least bought first", () => {
  expect(pickUpgradeKeepingPotionMoney(shop, 149, 0, nothingBought, "leastGold")).toBeUndefined();
  expect(pickUpgradeKeepingPotionMoney(shop, 150, 0, nothingBought, "leastGold")?.id).toBe("cs");
  expect(pickUpgradeKeepingPotionMoney(shop, 500, 0, new Map([["cs", 1]]), "leastGold")?.id).toBe(
    "gas",
  );
});

test("fewest-turn upgrades prefer the most levels per purchase, else the cheapest", () => {
  expect(pickUpgradeKeepingPotionMoney(shop, 350, 0, nothingBought, "fewestTurns")?.id).toBe("ch");
  expect(pickUpgradeKeepingPotionMoney(shop, 349, 0, nothingBought, "fewestTurns")?.id).toBe("cs");
  expect(pickUpgradeKeepingPotionMoney(shop, 149, 0, nothingBought, "fewestTurns")).toBeUndefined();
});

test("attemptable leaves out impossible jobs and diamond steals", () => {
  const impossible = testMessage({ adId: "impossible", probability: "Impossible" });
  const diamond = testMessage({
    adId: "diamond",
    message: "Steal super awesome diamond cat from Tanu Eccleston",
  });
  const gamble = testMessage({ adId: "gamble", probability: "Gamble" });

  expect(attemptable(testSituation({}, [impossible, diamond, gamble]))).toEqual([gamble]);
  expect(safestAttemptable(testSituation({}, [impossible, diamond, gamble]))).toBe(gamble);
  expect(nothingAttemptable(testSituation({}, [impossible, diamond]))).toBe(true);
});

test("pickSafest follows the estimated success chance", () => {
  const sureThing = testMessage({ adId: "sure", probability: "Sure thing", reward: 5 });
  const pieceOfCake = testMessage({ adId: "cake", probability: "Piece of cake", reward: 50 });
  const detrimental = testMessage({ adId: "detrimental", probability: "Rather detrimental" });
  const fire = testMessage({ adId: "fire", probability: "Playing with fire", reward: 500 });
  expect(pickSafest([pieceOfCake, sureThing])).toBe(sureThing);
  expect(pickSafest([fire, detrimental])).toBe(detrimental);
});

test("from level 40 only multi-level upgrades are worth buying", () => {
  expect(
    pickUpgradeKeepingPotionMoney(shop, 349, 40, nothingBought, "fewestTurns"),
  ).toBeUndefined();
  expect(pickUpgradeKeepingPotionMoney(shop, 350, 40, nothingBought, "fewestTurns")?.id).toBe("ch");
  expect(pickUpgradeKeepingPotionMoney(shop, 500, 40, nothingBought, "leastGold")?.id).toBe("ch");
});

const stealAndShare = testMessage({
  adId: "share",
  probability: "Piece of cake",
  message: "Steal pot delivery to Shinobu Giffard and share some of the profits with the people.",
});
const investigate = testMessage({
  adId: "investigate",
  probability: "Gamble",
  message: "Investigate Natille Kingston and find out their relation to the magic clothes.",
});
const atState = (state: number) =>
  memoryAfter((memory) => memory.checkedReputation({ people: 0, state, underworld: 0 }));

test("jobs that would push state reputation into the diamond trap are not attemptable", () => {
  expect(attemptable(testSituation({}, [stealAndShare], atState(-6)))).toEqual([stealAndShare]);
  expect(attemptable(testSituation({}, [stealAndShare], atState(-8)))).toEqual([]);
});

test("below the trap, jobs that do not lower state reputation stay attemptable", () => {
  expect(attemptable(testSituation({}, [stealAndShare, investigate], atState(-12)))).toEqual([
    investigate,
  ]);
});
