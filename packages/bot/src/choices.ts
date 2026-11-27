import { adTypeOf } from "@mugloar/game/ad-type-mapper";
import { isDiamondSteal, isImpossible, successChance, successChanceOf } from "@mugloar/game/ads";
import type { Message, Reputation } from "@mugloar/game/api";
import {
  DIAMOND_STEALS_APPEAR_AT_STATE_REPUTATION,
  estimateReputationAfterSuccess,
} from "@mugloar/game/reputation";
import type { Item } from "@mugloar/game/item";
import type { Shop } from "@mugloar/game/shop";
import type { Situation } from "./action";

export const isSimpleTask = (message: Message) =>
  successChance(message) >= successChanceOf("Walk in the park");

export function pickSafest(messages: Message[]): Message | undefined {
  return messages.toSorted((a, b) => successChance(b) - successChance(a) || b.reward - a.reward)[0];
}

export function lowersStateReputationIntoDiamondTrap(message: Message, reputation: Reputation) {
  const after = estimateReputationAfterSuccess(reputation, adTypeOf(message));
  return after.state < reputation.state && after.state <= DIAMOND_STEALS_APPEAR_AT_STATE_REPUTATION;
}

export const attemptable = ({ messages, memory }: Situation) =>
  messages.filter(
    (message) =>
      !isImpossible(message) &&
      !isDiamondSteal(message) &&
      !lowersStateReputationIntoDiamondTrap(message, memory.estimatedReputation),
  );

export const safestAttemptable = (situation: Situation) => pickSafest(attemptable(situation));

export const nothingAttemptable = (situation: Situation) => attemptable(situation).length === 0;

export type UpgradePriority = "fewestTurns" | "leastGold";

export const SINGLE_LEVEL_UPGRADES_STOP_PAYING_AT_LEVEL = 40;

const worthwhileAtLevel = (item: Item, level: number) =>
  item.levels > 1 || level < SINGLE_LEVEL_UPGRADES_STOP_PAYING_AT_LEVEL;

export function pickUpgradeKeepingPotionMoney(
  shop: Shop,
  gold: number,
  level: number,
  timesBought: ReadonlyMap<string, number>,
  priority: UpgradePriority,
): Item | undefined {
  const potionMoney = shop.healingPotion?.cost ?? 0;
  const timesBoughtOf = (item: Item) => timesBought.get(item.id) ?? 0;
  const morePreferred = (a: Item, b: Item) =>
    (priority === "fewestTurns" ? b.levels - a.levels : 0) ||
    a.cost - b.cost ||
    timesBoughtOf(a) - timesBoughtOf(b);
  return shop.upgrades
    .filter((item) => worthwhileAtLevel(item, level) && gold - item.cost >= potionMoney)
    .toSorted(morePreferred)[0];
}
