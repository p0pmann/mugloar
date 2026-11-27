import { AdType } from "./ad-type";
import type { Reputation } from "./api";

export const STARTING_REPUTATION: Reputation = { people: 0, state: 0, underworld: 0 };

const NO_CHANGE: Reputation = { people: 0, state: 0, underworld: 0 };

export const KNOWN_REPUTATION_CHANGE_ON_SUCCESS: Partial<Record<AdType, Reputation>> = {
  [AdType.StealAndShare]: { people: 1, state: -2, underworld: 0 },
  [AdType.Defend]: { people: 0, state: 0, underworld: 0 },
  [AdType.ReachAgreement]: { people: 0.2, state: 0, underworld: 0 },
  [AdType.Sell]: { people: 0.1, state: 0, underworld: 0 },
  [AdType.Escort]: { people: 0.1, state: 0, underworld: 0 },
};

export function estimateReputationAfterSuccess(reputation: Reputation, type: AdType): Reputation {
  const change = KNOWN_REPUTATION_CHANGE_ON_SUCCESS[type] ?? NO_CHANGE;
  return {
    people: reputation.people + change.people,
    state: reputation.state + change.state,
    underworld: reputation.underworld + change.underworld,
  };
}
