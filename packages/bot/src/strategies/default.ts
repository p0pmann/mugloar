import { SINGLE_LEVEL_UPGRADES_STOP_PAYING_AT_LEVEL } from "../choices";
import {
  aboutToSteal,
  atOneLife,
  levelAtLeast,
  nextFailureEndsGame,
  nothingAttemptable,
  realJobWaiting,
  reputationMayHaveChanged,
  safeJobExpiresNow,
  safestJobIsHopeless,
  safestJobOutlastsACheck,
  shoppedSinceLastAttempt,
  waitedTooLong,
} from "../conditions";
import {
  cheapestUpgrade,
  healingPotion,
  leastDangerousJob,
  safestJob,
  upgradeWorthATurn,
} from "../picks";
import { always, not, strategy, when } from "../rule";

export const BEFORE_SOLVING = strategy(
  when(nextFailureEndsGame.and(reputationMayHaveChanged)).checkReputation(),
  when(waitedTooLong).solve(leastDangerousJob),
  when(atOneLife).buy(healingPotion),
  when(not(safeJobExpiresNow)).buy(upgradeWorthATurn),
  when(
    levelAtLeast(SINGLE_LEVEL_UPGRADES_STOP_PAYING_AT_LEVEL)
      .and(realJobWaiting)
      .and(not(shoppedSinceLastAttempt.or(safeJobExpiresNow))),
  ).buy(healingPotion),
  when(nothingAttemptable.or(safestJobIsHopeless)).buy(cheapestUpgrade),
  when(nothingAttemptable).wait(),
  when(aboutToSteal.and(safestJobOutlastsACheck).and(reputationMayHaveChanged)).checkReputation(),
);

export const DEFAULT_STRATEGY = strategy(...BEFORE_SOLVING, always.solve(safestJob));
