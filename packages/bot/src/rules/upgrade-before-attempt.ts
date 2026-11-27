import { isHopeless } from "@mugloar/game/ads";
import type { Rule } from "../action";
import { buy } from "../buy";
import { attemptable, isSimpleTask, pickUpgradeKeepingPotionMoney } from "../choices";

export const upgradeBeforeAttempt: Rule = (situation) => {
  const { game, shop, memory } = situation;
  const candidates = attemptable(situation);
  const simpleTaskExpiresNow = candidates.some(
    (message) => isSimpleTask(message) && message.expiresIn <= 1,
  );
  if (simpleTaskExpiresNow) return undefined;
  const worthwhileTaskWaiting = candidates.some((message) => !isHopeless(message));
  const upgrade = pickUpgradeKeepingPotionMoney(
    shop,
    game.gold,
    game.level,
    memory.itemsBought,
    worthwhileTaskWaiting ? "fewestTurns" : "leastGold",
  );
  const isAnotherPurchaseBeforeAttempt = memory.shoppedSinceLastAttempt;
  const isMultiLevelUpgrade = upgrade !== undefined && upgrade.levels > 1;
  if (isAnotherPurchaseBeforeAttempt && !isMultiLevelUpgrade) return undefined;
  return buy(situation, upgrade);
};
