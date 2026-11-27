export const AdType = {
  Defend: "defend",
  Escort: "escort",
  Rescue: "rescue",
  Kill: "kill",
  Investigate: "investigate",
  Infiltrate: "infiltrate",
  Steal: "steal",
  StealAndShare: "steal & share",
  StealDiamond: "steal diamond",
  Advertise: "advertise",
  WriteBiography: "write biography",
  Sell: "sell",
  Transport: "transport",
  ReachAgreement: "reach agreement",
  Clean: "clean",
  Fix: "fix",
  Unknown: "unknown",
} as const;

export type AdType = (typeof AdType)[keyof typeof AdType];

export const STEALING: readonly AdType[] = [
  AdType.Steal,
  AdType.StealAndShare,
  AdType.StealDiamond,
];
