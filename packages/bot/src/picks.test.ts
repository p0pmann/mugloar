import { expect, test } from "vitest";
import { testMessage } from "@mugloar/game/test-fixtures";
import {
  cheapestUpgrade,
  healingPotion,
  jobRaisingPeopleReputation,
  leastDangerousJob,
  safestJob,
  safestJobKeepingReputation,
  untestedDiamondSteal,
  upgradeWorthATurn,
} from "./picks";
import {
  clawHoning,
  clawSharpening,
  diamond,
  easy,
  gamble,
  hopeless,
  impossible,
  memoryAfter,
  potion,
  testSituation,
} from "./test-fixtures";

const stealAndShare = testMessage({
  adId: "share",
  probability: "Sure thing",
  message: "Steal pot delivery to Shinobu Giffard and share some of the profits with the people.",
});
const advertise = testMessage({
  adId: "advertise",
  probability: "Quite likely",
  reward: 20,
  message:
    "Create an advertisement campaign for Lusine Leavitt to promote their water based business",
});
const sell = testMessage({
  adId: "sell",
  probability: "Sure thing",
  reward: 90,
  message: "Help Terttu Savidge to sell an unordinary water on the local market",
});
const defend = testMessage({
  adId: "defend",
  probability: "Sure thing",
  message: "Help defending mystery island in Ravendean from the intruders",
});

test("the safest job is never an impossible job or a diamond steal", () => {
  expect(safestJob.pick(testSituation({}, [impossible, diamond, gamble]))).toBe(gamble);
  expect(safestJob.pick(testSituation({}, [impossible, diamond]))).toBeUndefined();
});

test("the least dangerous job can be anything on the board", () => {
  expect(leastDangerousJob.pick(testSituation({}, [impossible]))).toBe(impossible);
  expect(leastDangerousJob.pick(testSituation({}, [impossible, gamble]))).toBe(gamble);
  expect(leastDangerousJob.pick(testSituation())).toBeUndefined();
});

test("the healing potion is picked only when affordable", () => {
  expect(healingPotion.pick(testSituation({ gold: 50 }))).toBe(potion);
  expect(healingPotion.pick(testSituation({ gold: 49 }))).toBeUndefined();
});

test("the cheapest upgrade keeps potion money and skips single levels from level 40", () => {
  expect(cheapestUpgrade.pick(testSituation({ gold: 150 }))).toBe(clawSharpening);
  expect(cheapestUpgrade.pick(testSituation({ gold: 149 }))).toBeUndefined();
  expect(cheapestUpgrade.pick(testSituation({ gold: 500, level: 40 }))).toBe(clawHoning);
});

test("an upgrade worth a turn is the most levels while a real job waits, else the cheapest", () => {
  expect(upgradeWorthATurn.pick(testSituation({ gold: 350 }, [easy]))).toBe(clawHoning);
  expect(upgradeWorthATurn.pick(testSituation({ gold: 349 }, [easy]))).toBe(clawSharpening);
  expect(upgradeWorthATurn.pick(testSituation({ gold: 350 }, [hopeless]))).toBe(clawSharpening);
});

test("only multi-level upgrades are worth another turn before the attempt", () => {
  const shopped = memoryAfter((memory) => memory.bought(clawHoning, true));
  expect(upgradeWorthATurn.pick(testSituation({ gold: 350 }, [easy], shopped))).toBe(clawHoning);
  expect(upgradeWorthATurn.pick(testSituation({ gold: 349 }, [easy], shopped))).toBeUndefined();
});

test("a diamond steal is picked for testing only once", () => {
  expect(untestedDiamondSteal.pick(testSituation({}, [easy, diamond]))).toBe(diamond);
  const tried = memoryAfter((memory) => memory.solved(diamond, false));
  expect(untestedDiamondSteal.pick(testSituation({}, [diamond], tried))).toBeUndefined();
});

test("the safest job keeping reputation skips jobs that lower it and hopeless ones", () => {
  expect(safestJobKeepingReputation.pick(testSituation({}, [stealAndShare, gamble]))).toBe(gamble);
  expect(
    safestJobKeepingReputation.pick(testSituation({}, [stealAndShare, hopeless])),
  ).toBeUndefined();
});

test("the job raising people reputation has the biggest expected gain at an acceptable risk", () => {
  expect(jobRaisingPeopleReputation.pick(testSituation({}, [sell, advertise, defend]))).toBe(
    advertise,
  );
  const riskyAdvertise = { ...advertise, adId: "risky", probability: "Gamble" };
  expect(
    jobRaisingPeopleReputation.pick(testSituation({}, [defend, riskyAdvertise])),
  ).toBeUndefined();
});
