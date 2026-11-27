import type { Strategy } from "../action";
import { solveJobRaisingPeopleReputation, solveSafest } from "../rules";
import { DEFAULT_STRATEGY } from "./default";

export const RAISE_PEOPLE_REPUTATION_STRATEGY: Strategy = DEFAULT_STRATEGY.flatMap((rule) =>
  rule === solveSafest ? [solveJobRaisingPeopleReputation, rule] : [rule],
);
