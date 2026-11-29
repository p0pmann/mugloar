import type { GameApi } from "@mugloar/game/api";
import { GameService } from "@mugloar/game/service";
import { expect, test } from "vitest";
import { BotMemory } from "./memory";
import { performAction } from "./perform";
import { easy, potion } from "./test-fixtures";

const game = { gameId: "g1", lives: 3, gold: 100, level: 0, score: 0, highScore: 0, turn: 0 };

const api: GameApi = {
  startGame: async () => game,
  getDecodedMessages: async () => [easy],
  solveMessage: async () => ({
    success: true,
    message: "Well done",
    lives: 3,
    gold: 110,
    score: 10,
    highScore: 10,
    turn: 1,
  }),
  getShopItems: async () => [],
  purchaseItem: async () => ({ shoppingSuccess: true, gold: 50, lives: 4, level: 0, turn: 1 }),
  investigateReputation: async () => ({ people: 1, state: -2, underworld: 0 }),
};

test("performAction solves an ad and remembers the attempt", async () => {
  const memory = new BotMemory();
  const service = new GameService(api, game);

  const result = await performAction(service, memory, { kind: "solve", message: easy });

  expect(result).toEqual({ success: true, message: "Well done" });
  expect(service.game).toMatchObject({ gold: 110, score: 10, turn: 1 });
  expect(memory.attemptsByAdType.size).toBe(1);
});

test("performAction buys an item and counts it", async () => {
  const memory = new BotMemory();
  const service = new GameService(api, game);

  expect(await performAction(service, memory, { kind: "buy", item: potion })).toEqual({
    success: true,
  });
  expect(memory.itemsBought.get("hpot")).toBe(1);
  expect(service.game.lives).toBe(4);
});

test("performAction records investigated and waited reputation", async () => {
  const memory = new BotMemory();
  const service = new GameService(api, game);

  await performAction(service, memory, { kind: "checkReputation" });
  expect(memory.estimatedReputation).toEqual({ people: 1, state: -2, underworld: 0 });

  await performAction(service, memory, { kind: "wait" });
  expect(memory.consecutiveWaits).toBe(1);
  expect(service.game.turn).toBe(2);
});
