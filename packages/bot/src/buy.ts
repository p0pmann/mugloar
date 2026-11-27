import type { Item } from "@mugloar/game/item";
import type { Action, Situation } from "./action";
import { pickUpgradeKeepingPotionMoney, type UpgradePriority } from "./choices";

export function buy({ memory }: Situation, item: Item | undefined): Action | undefined {
  if (!item || memory.purchaseFailedSinceLastAttempt) return undefined;
  return { kind: "buy", item };
}

export const buyUpgrade = (situation: Situation, priority: UpgradePriority) =>
  buy(
    situation,
    pickUpgradeKeepingPotionMoney(
      situation.shop,
      situation.game.gold,
      situation.game.level,
      situation.memory.itemsBought,
      priority,
    ),
  );
