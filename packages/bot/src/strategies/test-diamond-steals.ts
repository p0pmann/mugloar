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
import { all, always, any, available, not, strategy, when } from "../rule";

export const TEST_DIAMOND_STEALS_STRATEGY = strategy(
  when(all(nextFailureEndsGame, reputationMayHaveChanged)).checkReputation(),
  when(waitedTooLong).solve(leastDangerousJob),
  when(atOneLife).buy(healingPotion),
  when(all(available(untestedDiamondSteal), reputationMayHaveChanged)).checkReputation(),
  when(noNegativeReputation).solve(untestedDiamondSteal),
  when(not(safeJobExpiresNow)).buy(upgradeWorthATurn),
  when(any(nothingAttemptable, safestJobIsHopeless)).buy(cheapestUpgrade),
  when(nothingAttemptable).wait(),
  always.solve(safestJobKeepingReputation),
  always.solve(safestJob),
);
