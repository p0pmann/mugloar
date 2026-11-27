import type { Strategy } from "../action";
import { checkReputationAfterEachAttempt } from "../rules";
import { DEFAULT_STRATEGY } from "./default";

export const MEASURE_REPUTATION_STRATEGY: Strategy = [
  checkReputationAfterEachAttempt,
  ...DEFAULT_STRATEGY,
];
