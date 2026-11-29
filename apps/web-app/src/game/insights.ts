import { AdType } from "@mugloar/game/ad-type";
import { adTypeOf } from "@mugloar/game/ad-type-mapper";
import { isHopeless, isSureThing, successChance } from "@mugloar/game/ads";
import type { Message } from "@mugloar/game/api";
import { match, P } from "ts-pattern";
import { z } from "zod";

export const AdFamily = {
  Crime: "crime",
  Protection: "protection",
  Crown: "crown",
  Trade: "trade",
  Unknown: "unknown",
} as const;

export type AdFamily = (typeof AdFamily)[keyof typeof AdFamily];

export type RiskTag = "sure" | "hopeless" | "diamond" | "steal";

export interface AdInsight {
  message: Message;
  type: AdType;
  family: AdFamily;
  initial: string;
  chance: number;
  expectedValue: number;
  risks: RiskTag[];
}

export const AdSort = z.enum(["value", "chance", "reward", "expiry"]);
export type AdSort = z.infer<typeof AdSort>;

export const familyOf = (type: AdType): AdFamily =>
  match(type)
    .returnType<AdFamily>()
    .with(
      P.union(AdType.Steal, AdType.StealAndShare, AdType.StealDiamond, AdType.Kill),
      () => AdFamily.Crime,
    )
    .with(P.union(AdType.Defend, AdType.Escort, AdType.Rescue), () => AdFamily.Protection)
    .with(P.union(AdType.Investigate, AdType.Infiltrate), () => AdFamily.Crown)
    .with(AdType.Unknown, () => AdFamily.Unknown)
    .otherwise(() => AdFamily.Trade);

const initialOf = (type: AdType, message: Message) =>
  match(type)
    .with(AdType.WriteBiography, () => "B")
    .with(AdType.ReachAgreement, () => "A")
    .with(AdType.Unknown, () => message.message.trim().charAt(0).toUpperCase() || "?")
    .otherwise((known) => known.charAt(0).toUpperCase());

const risksOf = (type: AdType, message: Message): RiskTag[] => [
  ...(isSureThing(message) ? (["sure"] as const) : []),
  ...(isHopeless(message) ? (["hopeless"] as const) : []),
  ...(type === AdType.StealDiamond ? (["diamond"] as const) : []),
  ...(type === AdType.Steal || type === AdType.StealAndShare ? (["steal"] as const) : []),
];

export function insightOf(message: Message): AdInsight {
  const type = adTypeOf(message);
  const chance = successChance(message);
  return {
    message,
    type,
    family: familyOf(type),
    initial: initialOf(type, message),
    chance,
    expectedValue: message.reward * chance,
    risks: risksOf(type, message),
  };
}

const compareBy = (sort: AdSort) =>
  match(sort)
    .with("value", () => (a: AdInsight, b: AdInsight) => b.expectedValue - a.expectedValue)
    .with("chance", () => (a: AdInsight, b: AdInsight) => b.chance - a.chance)
    .with("reward", () => (a: AdInsight, b: AdInsight) => b.message.reward - a.message.reward)
    .with("expiry", () => (a: AdInsight, b: AdInsight) => a.message.expiresIn - b.message.expiresIn)
    .exhaustive();

export const boardInsights = (messages: readonly Message[], sort: AdSort): AdInsight[] =>
  messages.map(insightOf).toSorted(compareBy(sort));

export const typeLabel = (type: AdType) =>
  type === AdType.Unknown ? "Odd job" : type.charAt(0).toUpperCase() + type.slice(1);

export const formatChance = (chance: number) => `${Math.round(chance * 100)}%`;

export const formatValue = (value: number) =>
  value >= 10 ? Math.round(value).toString() : value.toFixed(1).replace(/\.0$/, "");
