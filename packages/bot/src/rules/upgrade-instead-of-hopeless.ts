import { isHopeless } from "@mugloar/game/ads";
import type { Rule } from "../action";
import { safestAttemptable } from "../choices";
import { buyUpgrade } from "../buy";

export const upgradeInsteadOfHopeless: Rule = (situation) => {
  const safest = safestAttemptable(situation.messages);
  return safest && isHopeless(safest) ? buyUpgrade(situation, "leastGold") : undefined;
};
