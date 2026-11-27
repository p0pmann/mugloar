import { isHopeless } from "@mugloar/game/ads";
import type { Rule } from "../action";
import { buy } from "../buy";
import {
  attemptable,
  isSimpleTask,
  safestAttemptable,
  SINGLE_LEVEL_UPGRADES_STOP_PAYING_AT_LEVEL,
} from "../choices";

export const buyPotionInsteadOfSingleLevelUpgrade: Rule = (situation) => {
  const { game, shop, memory } = situation;
  const potion = shop.healingPotion;
  if (!potion || memory.shoppedSinceLastAttempt) return undefined;
  if (game.level < SINGLE_LEVEL_UPGRADES_STOP_PAYING_AT_LEVEL || game.gold < potion.cost) {
    return undefined;
  }
  const job = safestAttemptable(situation);
  if (!job || isHopeless(job)) return undefined;
  const simpleTaskExpiresNow = attemptable(situation).some(
    (message) => isSimpleTask(message) && message.expiresIn <= 1,
  );
  return simpleTaskExpiresNow ? undefined : buy(situation, potion);
};
