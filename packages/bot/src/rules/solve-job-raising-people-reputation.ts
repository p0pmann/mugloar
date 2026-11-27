import { adTypeOf } from "@mugloar/game/ad-type-mapper";
import { successChance, successChanceOf } from "@mugloar/game/ads";
import type { Message } from "@mugloar/game/api";
import { estimateReputationAfterSuccess } from "@mugloar/game/reputation";
import type { Rule } from "../action";
import { attemptable } from "../choices";

const LEAST_CHANCE_WORTH_THE_RISK = successChanceOf("Quite likely");

export const solveJobRaisingPeopleReputation: Rule = (situation) => {
  const reputation = situation.memory.estimatedReputation;
  const peopleGain = (message: Message) =>
    estimateReputationAfterSuccess(reputation, adTypeOf(message)).people - reputation.people;
  const expectedGain = (message: Message) => peopleGain(message) * successChance(message);
  const best = attemptable(situation)
    .filter(
      (message) => successChance(message) >= LEAST_CHANCE_WORTH_THE_RISK && peopleGain(message) > 0,
    )
    .toSorted((a, b) => expectedGain(b) - expectedGain(a) || b.reward - a.reward)[0];
  return best ? { kind: "solve", message: best } : undefined;
};
