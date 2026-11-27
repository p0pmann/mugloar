import { isDiamondSteal, isImpossible, riskRank } from "@mugloar/game/ads";
import type { Message } from "@mugloar/game/api";
import type { Item } from "@mugloar/game/item";
import type { Shop } from "@mugloar/game/shop";

export const isSimpleTask = (message: Message) =>
  riskRank(message.probability) <= riskRank("Walk in the park");

export function pickSafest(messages: Message[]): Message | undefined {
  return messages.toSorted(
    (a, b) => riskRank(a.probability) - riskRank(b.probability) || b.reward - a.reward,
  )[0];
}

export const attemptable = (messages: Message[]) =>
  messages.filter((message) => !isImpossible(message) && !isDiamondSteal(message));

export const safestAttemptable = (messages: Message[]) => pickSafest(attemptable(messages));

export const nothingAttemptable = (messages: Message[]) => attemptable(messages).length === 0;

export type UpgradePriority = "fewestTurns" | "leastGold";

export function pickUpgradeKeepingPotionMoney(
  shop: Shop,
  gold: number,
  timesBought: ReadonlyMap<string, number>,
  priority: UpgradePriority,
): Item | undefined {
  const potionMoney = shop.healingPotion?.cost ?? 0;
  const timesBoughtOf = (item: Item) => timesBought.get(item.id) ?? 0;
  const morePreferred = (a: Item, b: Item) =>
    (priority === "fewestTurns" ? b.levels - a.levels : 0) ||
    a.cost - b.cost ||
    timesBoughtOf(a) - timesBoughtOf(b);
  return shop.upgrades.filter((item) => gold - item.cost >= potionMoney).toSorted(morePreferred)[0];
}
