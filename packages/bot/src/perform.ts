import type { GameService } from "@mugloar/game/service";
import { match } from "ts-pattern";
import type { Action } from "./action";
import type { ActionResult } from "./game-log";
import type { BotMemory } from "./memory";

export const performAction = (
  service: GameService,
  memory: BotMemory,
  action: Action,
): Promise<ActionResult> =>
  match(action)
    .with({ kind: "solve" }, async ({ message }) => {
      const result = await service.solve(message);
      memory.solved(message, result.success);
      return { success: result.success, message: result.message };
    })
    .with({ kind: "buy" }, async ({ item }) => {
      const success = await service.buy(item);
      memory.bought(item, success);
      return { success };
    })
    .with({ kind: "checkReputation" }, async () => {
      const reputation = await service.investigateReputation();
      memory.checkedReputation(reputation);
      return { reputation };
    })
    .with({ kind: "wait" }, async () => {
      const reputation = await service.investigateReputation();
      memory.waited(reputation);
      return { reputation };
    })
    .exhaustive();
