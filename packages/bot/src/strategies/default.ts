import type { Strategy } from "../action";
import {
  buyPotionAtOneLife,
  checkReputationBeforePossibleGameOver,
  buyPotionInsteadOfSingleLevelUpgrade,
  checkReputationBeforeLongSteal,
  endGameAfterWaitingTooLong,
  solveSafest,
  upgradeInsteadOfHopeless,
  upgradeOnceBeforeAttempt,
  upgradeWhenNothingAttemptable,
  waitWhenNothingAttemptable,
} from "../rules";

export const DEFAULT_STRATEGY: Strategy = [
  checkReputationBeforePossibleGameOver,
  endGameAfterWaitingTooLong,
  buyPotionAtOneLife,
  upgradeOnceBeforeAttempt,
  buyPotionInsteadOfSingleLevelUpgrade,
  upgradeWhenNothingAttemptable,
  waitWhenNothingAttemptable,
  upgradeInsteadOfHopeless,
  checkReputationBeforeLongSteal,
  solveSafest,
];
