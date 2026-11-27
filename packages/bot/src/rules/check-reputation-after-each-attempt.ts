import type { Rule } from "../action";

export const checkReputationAfterEachAttempt: Rule = ({ memory }) =>
  memory.attemptedSinceReputationCheck ? { kind: "checkReputation" } : undefined;
