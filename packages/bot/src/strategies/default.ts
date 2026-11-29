import type { Situation } from "../action";
import {
  atMostTwoLives,
  atOneLife,
  nextFailureEndsGame,
  nothingAttemptable,
  realJobWaiting,
  reputationMayHaveChanged,
  safeJobExpiresNow,
  safestJobIsHopeless,
  shoppedSinceLastAttempt,
  tooStrongForCheapUpgrades,
  sureThingWaiting,
  waitedTooLong,
} from "../conditions";
import {
  cheapestUpgrade,
  healingPotion,
  leastDangerousJob,
  mostValuableJob,
  safestJob,
  upgradeKeepingThreePotions,
  upgradeWorthATurn,
} from "../picks";
import { all, always, any, available, not, strategy, when } from "../rule";

const POINTS_TO_SECURE = 1000;
const MOST_TURNS_WAITING_FOR_A_SURE_THING = 8;

const securingPoints = ({ game }: Situation) => game.score < POINTS_TO_SECURE;

const stillWorthWaitingForASureThing = ({ memory }: Situation) =>
  memory.consecutiveWaits < MOST_TURNS_WAITING_FOR_A_SURE_THING;

const cannotHeal = not(available(healingPotion));
const cannotReplaceALife = all(atMostTwoLives, cannotHeal);

export const BEFORE_SOLVING = strategy(
  when(all(nextFailureEndsGame, reputationMayHaveChanged)).checkReputation(),
  when(waitedTooLong).solve(leastDangerousJob),
  when(atOneLife).buy(healingPotion),
  when(all(securingPoints, atMostTwoLives)).buy(healingPotion),
  when(
    all(securingPoints, cannotReplaceALife, not(sureThingWaiting), stillWorthWaitingForASureThing),
  ).wait(),
  when(all(securingPoints, not(safeJobExpiresNow))).buy(upgradeKeepingThreePotions),
  when(all(not(securingPoints), not(safeJobExpiresNow))).buy(upgradeWorthATurn),
  when(
    all(
      tooStrongForCheapUpgrades,
      realJobWaiting,
      not(any(shoppedSinceLastAttempt, safeJobExpiresNow)),
    ),
  ).buy(healingPotion),
  when(any(nothingAttemptable, safestJobIsHopeless)).buy(cheapestUpgrade),
  when(nothingAttemptable).wait(),
);

export const DEFAULT_STRATEGY = strategy(
  ...BEFORE_SOLVING,
  when(all(cannotHeal, any(securingPoints, atMostTwoLives))).solve(safestJob),
  always.solve(mostValuableJob),
);
