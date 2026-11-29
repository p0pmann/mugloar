import { isHopeless, isSureThing } from "@mugloar/game/ads";
import type { Message } from "@mugloar/game/api";
import type { Situation } from "./action";
import {
  attemptable,
  isSimpleTask,
  safestAttemptable,
  CHEAP_UPGRADES_STOP_PAYING_AT_LEVEL,
} from "./choices";
import { healingPotion } from "./picks";

export const MAX_CONSECUTIVE_WAITS = 10;

export const atOneLife = ({ game }: Situation) => game.lives === 1;

export const atMostTwoLives = ({ game }: Situation) => game.lives <= 2;

export const nextFailureEndsGame = (situation: Situation) =>
  situation.game.lives === 1 && healingPotion(situation) === undefined;

export const tooStrongForCheapUpgrades = ({ game }: Situation) =>
  game.level >= CHEAP_UPGRADES_STOP_PAYING_AT_LEVEL;

export const reputationMayHaveChanged = ({ memory }: Situation) =>
  memory.attemptedSinceReputationCheck;

export const noNegativeReputation = ({ memory }: Situation) =>
  Object.values(memory.estimatedReputation).every((value) => value >= 0);

export const shoppedSinceLastAttempt = ({ memory }: Situation) => memory.shoppedSinceLastAttempt;

export const waitedTooLong = ({ memory }: Situation) =>
  memory.longestWaitStreak >= MAX_CONSECUTIVE_WAITS;

export const nothingAttemptable = (situation: Situation) => attemptable(situation).length === 0;

export const safeJobExpiresNow = (situation: Situation) =>
  attemptable(situation).some((job) => isSimpleTask(job) && job.expiresIn <= 1);

const safestJobIs = (situation: Situation, matches: (job: Message) => boolean) => {
  const safest = safestAttemptable(situation);
  return safest !== undefined && matches(safest);
};

export const sureThingWaiting = (situation: Situation) => safestJobIs(situation, isSureThing);

export const safestJobIsHopeless = (situation: Situation) => safestJobIs(situation, isHopeless);

export const realJobWaiting = (situation: Situation) =>
  safestJobIs(situation, (job) => !isHopeless(job));
