import type { Rule } from "../action";
import { nothingAttemptable } from "../choices";

export const waitWhenNothingAttemptable: Rule = (situation) =>
  nothingAttemptable(situation) ? { kind: "wait" } : undefined;
