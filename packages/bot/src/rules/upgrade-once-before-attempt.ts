import { isHopeless } from "@mugloar/game/ads";
import type { Rule } from "../action";
import { attemptable, isSimpleTask } from "../choices";
import { buyUpgrade } from "../buy";

export const upgradeOnceBeforeAttempt: Rule = (situation) => {
  if (situation.memory.shoppedSinceLastAttempt) return undefined;
  const candidates = attemptable(situation.messages);
  const simpleTaskWouldExpire = candidates.some(
    (message) => isSimpleTask(message) && message.expiresIn <= 1,
  );
  if (simpleTaskWouldExpire) return undefined;
  const worthwhileTaskWaiting = candidates.some((message) => !isHopeless(message));
  return buyUpgrade(situation, worthwhileTaskWaiting ? "fewestTurns" : "leastGold");
};
