import type { Game, Reputation } from "@mugloar/game/api";
import type { Shop } from "@mugloar/game/shop";
import type { Decision, Situation } from "./action";

export type ActionResult = { success: boolean; message?: string } | { reputation: Reputation };

export interface GameLog {
  started(game: Readonly<Game>): void;
  sawShop(shop: Shop, game: Readonly<Game>): void;
  decided(situation: Situation, decision: Decision): void;
  performed(result: ActionResult): void;
  over(game: Readonly<Game>): void;
}

export const noGameLog: GameLog = {
  started: () => {},
  sawShop: () => {},
  decided: () => {},
  performed: () => {},
  over: () => {},
};
