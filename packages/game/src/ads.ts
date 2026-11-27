import { AdType, STEALING } from "./ad-type";
import { adTypeOf } from "./ad-type-mapper";
import type { Message } from "./api";

export const PROBABILITY_LABELS_SAFEST_FIRST = [
  "Piece of cake",
  "Sure thing",
  "Walk in the park",
  "Quite likely",
  "Hmmm....",
  "Gamble",
  "Risky",
  "Playing with fire",
  "Rather detrimental",
  "Suicide mission",
  "Impossible",
];

export function riskRank(probability: string): number {
  const rank = PROBABILITY_LABELS_SAFEST_FIRST.indexOf(probability);
  return rank === -1 ? riskRank("Impossible") : rank;
}

export const isDiamondSteal = (message: Message) => adTypeOf(message) === AdType.StealDiamond;

export const isImpossible = (message: Message) => message.probability === "Impossible";

export const isHopeless = (message: Message) =>
  riskRank(message.probability) >= riskRank("Suicide mission");

export const isSteal = (message: Message) => STEALING.includes(adTypeOf(message));
