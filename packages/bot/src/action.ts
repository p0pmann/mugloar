import type { Game, Message } from "@mugloar/game/api";
import type { Item } from "@mugloar/game/item";
import type { Shop } from "@mugloar/game/shop";
import type { BotMemory } from "./memory";

export type Action =
  | { kind: "solve"; message: Message }
  | { kind: "buy"; item: Item }
  | { kind: "checkReputation" }
  | { kind: "wait" };

export interface Situation {
  game: Readonly<Game>;
  messages: Message[];
  shop: Shop;
  memory: Readonly<BotMemory>;
}

export interface Rule {
  readonly name: string;
  apply(situation: Situation): Action | undefined;
}

export type Strategy = readonly Rule[];

export interface Decision {
  rule: string;
  action: Action;
}

export function decide(strategy: Strategy, situation: Situation): Decision {
  for (const rule of strategy) {
    const action = rule.apply(situation);
    if (action) return { rule: rule.name, action };
  }
  throw new Error(
    `No rule in the strategy applies on turn ${situation.game.turn} with ${situation.messages.length} ads`,
  );
}
