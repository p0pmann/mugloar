import type { Strategy } from "../action";
import {
  buyPotionAtOneLife,
  checkReputationBeforeLongSteal,
  endGameAfterWaitingTooLong,
  solveSafest,
  upgradeInsteadOfHopeless,
  upgradeOnceBeforeAttempt,
  upgradeWhenNothingAttemptable,
  waitWhenNothingAttemptable,
} from "../rules";

export const DEFAULT_STRATEGY: Strategy = [
  endGameAfterWaitingTooLong,
  buyPotionAtOneLife,
  upgradeOnceBeforeAttempt,
  upgradeWhenNothingAttemptable,
  waitWhenNothingAttemptable,
  upgradeInsteadOfHopeless,
  checkReputationBeforeLongSteal,
  solveSafest,
];
