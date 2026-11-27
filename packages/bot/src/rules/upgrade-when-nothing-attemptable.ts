import type { Rule } from "../action";
import { nothingAttemptable } from "../choices";
import { buyUpgrade } from "../buy";

export const upgradeWhenNothingAttemptable: Rule = (situation) =>
  nothingAttemptable(situation.messages) ? buyUpgrade(situation, "leastGold") : undefined;
