import { isHopeless, isSteal } from "@mugloar/game/ads";
import type { Message } from "@mugloar/game/api";
import type { Situation } from "./action";
import { attemptable, isSimpleTask, safestAttemptable } from "./choices";
import { healingPotion } from "./picks";
import { condition } from "./rule";

export const MAX_CONSECUTIVE_WAITS = 5;

export const atOneLife = condition("atOneLife", ({ game }) => game.lives === 1);

export const nextFailureEndsGame = condition(
  "nextFailureEndsGame",
  (situation) => situation.game.lives === 1 && healingPotion.pick(situation) === undefined,
);

export const levelAtLeast = (level: number) =>
  condition(`levelAtLeast(${level})`, ({ game }) => game.level >= level);

export const reputationMayHaveChanged = condition(
  "reputationMayHaveChanged",
  ({ memory }) => memory.attemptedSinceReputationCheck,
);

export const noNegativeReputation = condition("noNegativeReputation", ({ memory }) =>
  Object.values(memory.estimatedReputation).every((value) => value >= 0),
);

export const shoppedSinceLastAttempt = condition(
  "shoppedSinceLastAttempt",
  ({ memory }) => memory.shoppedSinceLastAttempt,
);

export const waitedTooLong = condition(
  "waitedTooLong",
  ({ memory }) => memory.longestWaitStreak >= MAX_CONSECUTIVE_WAITS,
);

export const nothingAttemptable = condition(
  "nothingAttemptable",
  (situation) => attemptable(situation).length === 0,
);

export const safeJobExpiresNow = condition("safeJobExpiresNow", (situation) =>
  attemptable(situation).some((job) => isSimpleTask(job) && job.expiresIn <= 1),
);

const safestJobIs = (matches: (job: Message) => boolean) => (situation: Situation) => {
  const safest = safestAttemptable(situation);
  return safest !== undefined && matches(safest);
};

export const safestJobIsHopeless = condition("safestJobIsHopeless", safestJobIs(isHopeless));

export const realJobWaiting = condition(
  "realJobWaiting",
  safestJobIs((job) => !isHopeless(job)),
);

export const aboutToSteal = condition("aboutToSteal", safestJobIs(isSteal));

export const safestJobOutlastsACheck = condition(
  "safestJobOutlastsACheck",
  safestJobIs((job) => job.expiresIn > 1),
);
