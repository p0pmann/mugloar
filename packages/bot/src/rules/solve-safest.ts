import type { Rule } from "../action";
import { safestAttemptable } from "../choices";

export const solveSafest: Rule = (situation) => {
  const safest = safestAttemptable(situation);
  return safest ? { kind: "solve", message: safest } : undefined;
};
