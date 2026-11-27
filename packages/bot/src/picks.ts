import { AdType } from "@mugloar/game/ad-type";
import { adTypeOf } from "@mugloar/game/ad-type-mapper";
import { isDiamondSteal, isHopeless, successChance, successChanceOf } from "@mugloar/game/ads";
import type { Message } from "@mugloar/game/api";
import { estimateReputationAfterSuccess } from "@mugloar/game/reputation";
import type { Situation } from "./action";
import {
  attemptable,
  pickSafest,
  pickUpgradeKeepingPotionMoney,
  safestAttemptable,
  type UpgradePriority,
} from "./choices";
import { picker } from "./rule";

export const safestJob = picker("safestJob", safestAttemptable);

export const leastDangerousJob = picker("leastDangerousJob", ({ messages }) =>
  pickSafest(messages),
);

export const untestedDiamondSteal = picker("untestedDiamondSteal", ({ messages, memory }) => {
  const alreadyTested = memory.attemptsByAdType.has(AdType.StealDiamond);
  return alreadyTested ? undefined : pickSafest(messages.filter(isDiamondSteal));
});

const REPUTATION_LOWERING_TYPES: ReadonlySet<AdType> = new Set([
  AdType.StealAndShare,
  AdType.Steal,
  AdType.Kill,
  AdType.Infiltrate,
]);

const lowersReputation = (job: Message) => REPUTATION_LOWERING_TYPES.has(adTypeOf(job));

export const safestJobKeepingReputation = picker("safestJobKeepingReputation", (situation) =>
  pickSafest(attemptable(situation).filter((job) => !lowersReputation(job) && !isHopeless(job))),
);

const LEAST_CHANCE_WORTH_RISKING_FOR_REPUTATION = successChanceOf("Quite likely");

const isWorthRiskingForReputation = (job: Message) =>
  successChance(job) >= LEAST_CHANCE_WORTH_RISKING_FOR_REPUTATION;

export const jobRaisingPeopleReputation = picker("jobRaisingPeopleReputation", (situation) => {
  const reputation = situation.memory.estimatedReputation;
  const peopleGain = (job: Message) =>
    estimateReputationAfterSuccess(reputation, adTypeOf(job)).people - reputation.people;
  const expectedGain = (job: Message) => peopleGain(job) * successChance(job);

  return attemptable(situation)
    .filter((job) => isWorthRiskingForReputation(job) && peopleGain(job) > 0)
    .toSorted((a, b) => expectedGain(b) - expectedGain(a) || b.reward - a.reward)[0];
});

export const healingPotion = picker("healingPotion", ({ shop, game }) => {
  const potion = shop.healingPotion;
  const isAffordable = potion !== undefined && game.gold >= potion.cost;
  return isAffordable ? potion : undefined;
});

const affordableUpgrade = ({ shop, game, memory }: Situation, priority: UpgradePriority) =>
  pickUpgradeKeepingPotionMoney(shop, game.gold, game.level, memory.itemsBought, priority);

export const cheapestUpgrade = picker("cheapestUpgrade", (situation) =>
  affordableUpgrade(situation, "leastGold"),
);

export const upgradeWorthATurn = picker("upgradeWorthATurn", (situation) => {
  const safest = safestAttemptable(situation);
  const realJobWaiting = safest !== undefined && !isHopeless(safest);
  const upgrade = affordableUpgrade(situation, realJobWaiting ? "fewestTurns" : "leastGold");

  const isFirstPurchaseBeforeAttempt = !situation.memory.shoppedSinceLastAttempt;
  const addsSeveralLevels = upgrade !== undefined && upgrade.levels > 1;
  return isFirstPurchaseBeforeAttempt || addsSeveralLevels ? upgrade : undefined;
});
