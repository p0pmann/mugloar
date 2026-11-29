import type { Action } from "@mugloar/bot/action";
import type { ActionResult } from "@mugloar/bot/game-log";
import { match, P } from "ts-pattern";
import { z } from "zod";

export const Actor = z.enum(["you", "bot"]);
export type Actor = z.infer<typeof Actor>;

export const JournalEntry = z.object({
  id: z.string(),
  turn: z.number(),
  actor: Actor,
  outcome: z.enum(["success", "failure", "info"]),
  title: z.string(),
  detail: z.string(),
});

export type JournalEntry = z.infer<typeof JournalEntry>;

const formatReputation = (value: number) => (Math.round(value * 10) / 10).toString();

export function journalEntryFor(
  action: Action,
  result: ActionResult,
  turn: number,
  actor: Actor,
): JournalEntry {
  const entry = match({ action, result })
    .with(
      { action: { kind: "solve" }, result: { success: P.boolean } },
      ({ action: { message }, result: { success, message: outcome } }) => ({
        outcome: success ? ("success" as const) : ("failure" as const),
        title: message.message,
        detail: outcome ?? "",
      }),
    )
    .with(
      { action: { kind: "buy" }, result: { success: P.boolean } },
      ({ action: { item }, result: { success } }) => ({
        outcome: success ? ("success" as const) : ("failure" as const),
        title: success ? `Bought ${item.name}` : `Could not buy ${item.name}`,
        detail: success ? `Spent ${item.cost} gold` : "Not enough gold",
      }),
    )
    .with({ result: { reputation: P.select() } }, ({ people, state, underworld }) => ({
      outcome: "info" as const,
      title: action.kind === "wait" ? "Waited a turn" : "Investigated reputation",
      detail: `People ${formatReputation(people)} · State ${formatReputation(state)} · Underworld ${formatReputation(underworld)}`,
    }))
    .otherwise(() => ({ outcome: "info" as const, title: "Turn passed", detail: "" }));
  return { id: `${turn}-${actor}-${action.kind}`, turn, actor, ...entry };
}
