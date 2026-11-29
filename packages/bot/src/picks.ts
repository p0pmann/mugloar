import { AdType } from "@mugloar/game/ad-type";
import { adTypeOf } from "@mugloar/game/ad-type-mapper";
import { isDiamondSteal, isHopeless, successChance, successChanceOf } from "@mugloar/game/ads";
import type { Message } from "@mugloar/game/api";
import { estimateReputationAfterSuccess } from "@mugloar/game/reputation";
import type { Situation } from "./action";
import {
  attemptable,
  pickAffordableUpgrade,
  pickSafest,
  safestAttemptable,
  type UpgradePriority,
} from "./choices";

export const safestJob = (situation: Situation) => safestAttemptable(situation);

const GOLD_A_FAILED_ATTEMPT_COSTS = 100;

const expectedGold = (job: Message) =>
  successChance(job) * job.reward - (1 - successChance(job)) * GOLD_A_FAILED_ATTEMPT_COSTS;

export const mostValuableJob = (situation: Situation) =>
  attemptable(situation).toSorted((a, b) => expectedGold(b) - expectedGold(a))[0];

export const leastDangerousJob = ({ messages }: Situation) => pickSafest(messages);

export const untestedDiamondSteal = ({ messages, memory }: Situation) => {
  const alreadyTested = memory.attemptsByAdType.has(AdType.StealDiamond);
  return alreadyTested ? undefined : pickSafest(messages.filter(isDiamondSteal));
};

const REPUTATION_LOWERING_TYPES: ReadonlySet<AdType> = new Set([
  AdType.StealAndShare,
  AdType.Steal,
  AdType.Kill,
  AdType.Infiltrate,
]);

const lowersReputation = (job: Message) => REPUTATION_LOWERING_TYPES.has(adTypeOf(job));

export const safestJobKeepingReputation = (situation: Situation) =>
  pickSafest(attemptable(situation).filter((job) => !lowersReputation(job) && !isHopeless(job)));

const LEAST_CHANCE_WORTH_RISKING_FOR_REPUTATION = successChanceOf("Quite likely");

const isWorthRiskingForReputation = (job: Message) =>
  successChance(job) >= LEAST_CHANCE_WORTH_RISKING_FOR_REPUTATION;

export const jobRaisingPeopleReputation = (situation: Situation) => {
  const reputation = situation.memory.estimatedReputation;
  const peopleGain = (job: Message) =>
    estimateReputationAfterSuccess(reputation, adTypeOf(job)).people - reputation.people;
  const expectedGain = (job: Message) => peopleGain(job) * successChance(job);

  return attemptable(situation)
    .filter((job) => isWorthRiskingForReputation(job) && peopleGain(job) > 0)
    .toSorted((a, b) => expectedGain(b) - expectedGain(a) || b.reward - a.reward)[0];
};

export const healingPotion = ({ shop, game }: Situation) => {
  const potion = shop.healingPotion;
  const isAffordable = potion !== undefined && game.gold >= potion.cost;
  return isAffordable ? potion : undefined;
};

const affordableUpgrade = (
  situation: Situation,
  priority: UpgradePriority,
  potionsKept: number,
) => {
  const { shop, game, memory } = situation;
  const goldForPotions = potionsKept * (shop.healingPotion?.cost ?? 0);
  return pickAffordableUpgrade(
    shop,
    game.gold - goldForPotions,
    game.level,
    memory.itemsBought,
    priority,
  );
};

export const cheapestUpgrade = (situation: Situation) =>
  affordableUpgrade(situation, "leastGold", 1);

function upgradeWorthATurnKeepingPotions(situation: Situation, potionsKept: number) {
  const safest = safestAttemptable(situation);
  const realJobWaiting = safest !== undefined && !isHopeless(safest);
  const priority = realJobWaiting ? "fewestTurns" : "leastGold";
  const upgrade = affordableUpgrade(situation, priority, potionsKept);

  const isFirstPurchaseBeforeAttempt = !situation.memory.shoppedSinceLastAttempt;
  const addsSeveralLevels = upgrade !== undefined && upgrade.levels > 1;
  return isFirstPurchaseBeforeAttempt || addsSeveralLevels ? upgrade : undefined;
}

export const upgradeWorthATurn = (situation: Situation) =>
  upgradeWorthATurnKeepingPotions(situation, 1);

export const upgradeKeepingThreePotions = (situation: Situation) =>
  upgradeWorthATurnKeepingPotions(situation, 3);
