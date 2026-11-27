import {
  atOneLife,
  nextFailureEndsGame,
  noNegativeReputation,
  nothingAttemptable,
  reputationMayHaveChanged,
  safeJobExpiresNow,
  safestJobIsHopeless,
  waitedTooLong,
} from "../conditions";
import {
  cheapestUpgrade,
  healingPotion,
  leastDangerousJob,
  safestJob,
  safestJobKeepingReputation,
  untestedDiamondSteal,
  upgradeWorthATurn,
} from "../picks";
import { always, available, not, strategy, when } from "../rule";

export const TEST_DIAMOND_STEALS_STRATEGY = strategy(
  when(nextFailureEndsGame.and(reputationMayHaveChanged)).checkReputation(),
  when(waitedTooLong).solve(leastDangerousJob),
  when(atOneLife).buy(healingPotion),
  when(available(untestedDiamondSteal).and(reputationMayHaveChanged)).checkReputation(),
  when(noNegativeReputation).solve(untestedDiamondSteal),
  when(not(safeJobExpiresNow)).buy(upgradeWorthATurn),
  when(nothingAttemptable.or(safestJobIsHopeless)).buy(cheapestUpgrade),
  when(nothingAttemptable).wait(),
  always.solve(safestJobKeepingReputation),
  always.solve(safestJob),
);
