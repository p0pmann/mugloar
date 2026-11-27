import { reputationMayHaveChanged } from "../conditions";
import { strategy, when } from "../rule";
import { DEFAULT_STRATEGY } from "./default";

export const MEASURE_REPUTATION_STRATEGY = strategy(
  when(reputationMayHaveChanged).checkReputation(),
  ...DEFAULT_STRATEGY,
);
