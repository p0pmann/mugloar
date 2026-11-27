import type { Rule } from "../action";
import { pickSafest } from "../choices";

export const MAX_CONSECUTIVE_WAITS = 5;

export const endGameAfterWaitingTooLong: Rule = ({ messages, memory }) => {
  if (memory.longestWaitStreak < MAX_CONSECUTIVE_WAITS) return undefined;
  const leastDangerous = pickSafest(messages);
  return leastDangerous ? { kind: "solve", message: leastDangerous } : undefined;
};
