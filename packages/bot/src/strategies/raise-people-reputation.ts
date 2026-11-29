import { jobRaisingPeopleReputation, mostValuableJob } from "../picks";
import { always, strategy } from "../rule";
import { BEFORE_SOLVING } from "./default";

export const RAISE_PEOPLE_REPUTATION_STRATEGY = strategy(
  ...BEFORE_SOLVING,
  always.solve(jobRaisingPeopleReputation),
  always.solve(mostValuableJob),
);
