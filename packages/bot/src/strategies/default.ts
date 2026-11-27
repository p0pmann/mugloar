import type { Strategy } from "../action";
import {
  buyPotionAtOneLife,
  checkReputationBeforePossibleGameOver,
  buyPotionInsteadOfSingleLevelUpgrade,
  checkReputationBeforeLongSteal,
  endGameAfterWaitingTooLong,
  solveSafest,
  upgradeInsteadOfHopeless,
  upgradeBeforeAttempt,
  upgradeWhenNothingAttemptable,
  waitWhenNothingAttemptable,
} from "../rules";

export const DEFAULT_STRATEGY: Strategy = [
  checkReputationBeforePossibleGameOver,
  endGameAfterWaitingTooLong,
  buyPotionAtOneLife,
  upgradeBeforeAttempt,
  buyPotionInsteadOfSingleLevelUpgrade,
  upgradeWhenNothingAttemptable,
  waitWhenNothingAttemptable,
  upgradeInsteadOfHopeless,
  checkReputationBeforeLongSteal,
  solveSafest,
];
