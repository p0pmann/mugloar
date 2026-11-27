import type { Strategy } from "../action";
import {
  buyPotionAtOneLife,
  checkReputationBeforePossibleGameOver,
  checkReputationBeforeDiamondSteal,
  endGameAfterWaitingTooLong,
  solveSafest,
  solveSafestWithoutHurtingReputation,
  stealDiamondAtNeutralReputation,
  upgradeInsteadOfHopeless,
  upgradeBeforeAttempt,
  upgradeWhenNothingAttemptable,
  waitWhenNothingAttemptable,
} from "../rules";

export const TEST_DIAMOND_STEALS_STRATEGY: Strategy = [
  checkReputationBeforePossibleGameOver,
  endGameAfterWaitingTooLong,
  buyPotionAtOneLife,
  checkReputationBeforeDiamondSteal,
  stealDiamondAtNeutralReputation,
  upgradeBeforeAttempt,
  upgradeWhenNothingAttemptable,
  waitWhenNothingAttemptable,
  upgradeInsteadOfHopeless,
  solveSafestWithoutHurtingReputation,
  solveSafest,
];
