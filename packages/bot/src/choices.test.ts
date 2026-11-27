import { expect, test } from "vitest";
import { Shop } from "@mugloar/game/shop";
import { testMessage } from "@mugloar/game/test-fixtures";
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
  expect(pickUpgradeKeepingPotionMoney(shop, 149, nothingBought, "leastGold")).toBeUndefined();
  expect(pickUpgradeKeepingPotionMoney(shop, 150, nothingBought, "leastGold")?.id).toBe("cs");
  expect(pickUpgradeKeepingPotionMoney(shop, 500, new Map([["cs", 1]]), "leastGold")?.id).toBe(
    "gas",
  );
});

test("fewest-turn upgrades prefer the most levels per purchase, else the cheapest", () => {
  expect(pickUpgradeKeepingPotionMoney(shop, 350, nothingBought, "fewestTurns")?.id).toBe("ch");
  expect(pickUpgradeKeepingPotionMoney(shop, 349, nothingBought, "fewestTurns")?.id).toBe("cs");
  expect(pickUpgradeKeepingPotionMoney(shop, 149, nothingBought, "fewestTurns")).toBeUndefined();
});

test("attemptable leaves out impossible jobs and diamond steals", () => {
  const impossible = testMessage({ adId: "impossible", probability: "Impossible" });
  const diamond = testMessage({
    adId: "diamond",
    message: "Steal super awesome diamond cat from Tanu Eccleston",
  });
  const gamble = testMessage({ adId: "gamble", probability: "Gamble" });

  expect(attemptable([impossible, diamond, gamble])).toEqual([gamble]);
  expect(safestAttemptable([impossible, diamond, gamble])).toBe(gamble);
  expect(nothingAttemptable([impossible, diamond])).toBe(true);
});

test("pickSafest follows the estimated success chance", () => {
  const sureThing = testMessage({ adId: "sure", probability: "Sure thing", reward: 5 });
  const pieceOfCake = testMessage({ adId: "cake", probability: "Piece of cake", reward: 50 });
  const detrimental = testMessage({ adId: "detrimental", probability: "Rather detrimental" });
  const fire = testMessage({ adId: "fire", probability: "Playing with fire", reward: 500 });
  expect(pickSafest([pieceOfCake, sureThing])).toBe(sureThing);
  expect(pickSafest([fire, detrimental])).toBe(detrimental);
});
