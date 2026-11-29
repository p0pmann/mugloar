import { AdType, STEALING } from "./ad-type";
import { adTypeOf } from "./ad-type-mapper";
import type { Message } from "./api";

const ESTIMATED_SUCCESS_CHANCE: Record<string, number> = {
  "Sure thing": 1,
  "Piece of cake": 0.96,
  "Walk in the park": 0.85,
  "Quite likely": 0.72,
  "Hmmm....": 0.67,
  Gamble: 0.49,
  Risky: 0.49,
  "Rather detrimental": 0.36,
  "Playing with fire": 0.24,
  "Suicide mission": 0.05,
  Impossible: 0,
};

const HOPELESS_BELOW_CHANCE = 0.1;

export const successChanceOf = (probability: string) => ESTIMATED_SUCCESS_CHANCE[probability] ?? 0;

export const successChance = (message: Message) => successChanceOf(message.probability);

export const isDiamondSteal = (message: Message) => adTypeOf(message) === AdType.StealDiamond;

export const isSureThing = (message: Message) => message.probability === "Sure thing";

export const isImpossible = (message: Message) => message.probability === "Impossible";

export const isHopeless = (message: Message) => successChance(message) < HOPELESS_BELOW_CHANCE;

export const isSteal = (message: Message) => STEALING.includes(adTypeOf(message));
