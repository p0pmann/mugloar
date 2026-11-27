import { isSteal } from "@mugloar/game/ads";
import type { Rule } from "../action";
import { safestAttemptable } from "../choices";

export const checkReputationBeforeLongSteal: Rule = (situation) => {
  const safest = safestAttemptable(situation.messages);
  const worthChecking =
    safest &&
    isSteal(safest) &&
    safest.expiresIn > 1 &&
    situation.memory.attemptedSinceReputationCheck;
  return worthChecking ? { kind: "checkReputation" } : undefined;
};
