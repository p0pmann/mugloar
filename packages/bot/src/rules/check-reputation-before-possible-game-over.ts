import type { Rule } from "../action";

export const checkReputationBeforePossibleGameOver: Rule = ({ game, shop, memory }) => {
  const potion = shop.healingPotion;
  const canHeal = potion !== undefined && game.gold >= potion.cost;
  const nextFailureEndsGame = game.lives === 1 && !canHeal;
  return nextFailureEndsGame && memory.attemptedSinceReputationCheck
    ? { kind: "checkReputation" }
    : undefined;
};
