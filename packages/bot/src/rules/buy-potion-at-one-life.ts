import type { Rule } from "../action";
import { buy } from "../buy";

export const buyPotionAtOneLife: Rule = (situation) => {
  const potion = situation.shop.healingPotion;
  if (situation.game.lives !== 1 || !potion || situation.game.gold < potion.cost) return undefined;
  return buy(situation, potion);
};
