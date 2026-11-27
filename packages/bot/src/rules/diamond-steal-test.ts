import { AdType } from "@mugloar/game/ad-type";
import { adTypeOf } from "@mugloar/game/ad-type-mapper";
import { isDiamondSteal, isHopeless } from "@mugloar/game/ads";
import type { Message } from "@mugloar/game/api";
import type { Rule, Situation } from "../action";
import { attemptable, pickSafest } from "../choices";

const LOWERS_REPUTATION: ReadonlySet<AdType> = new Set([
  AdType.StealAndShare,
  AdType.Steal,
  AdType.Kill,
  AdType.Infiltrate,
]);

const diamondStealToTest = ({ messages, memory }: Situation): Message | undefined =>
  memory.attemptsByAdType.has(AdType.StealDiamond)
    ? undefined
    : pickSafest(messages.filter(isDiamondSteal));

const hasNoNegativeReputation = ({ memory }: Situation) =>
  Object.values(memory.estimatedReputation).every((value) => value >= 0);

export const checkReputationBeforeDiamondSteal: Rule = (situation) =>
  diamondStealToTest(situation) && situation.memory.attemptedSinceReputationCheck
    ? { kind: "checkReputation" }
    : undefined;

export const stealDiamondAtNeutralReputation: Rule = (situation) => {
  const diamondSteal = diamondStealToTest(situation);
  if (!diamondSteal || !hasNoNegativeReputation(situation)) return undefined;
  return { kind: "solve", message: diamondSteal };
};

export const solveSafestWithoutHurtingReputation: Rule = (situation) => {
  const harmless = attemptable(situation).filter(
    (message) => !LOWERS_REPUTATION.has(adTypeOf(message)),
  );
  const safest = pickSafest(harmless);
  return safest && !isHopeless(safest) ? { kind: "solve", message: safest } : undefined;
};
