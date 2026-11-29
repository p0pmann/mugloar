import { expect, test } from "vitest";
import type { GameApi } from "./api";
import { GameService } from "./service";
import { Item } from "./item";
import { testMessage } from "./test-fixtures";

test("GameService keeps game state in sync", async () => {
  const api: GameApi = {
    startGame: async () => ({
      gameId: "g1",
      lives: 3,
      gold: 0,
      level: 0,
      score: 0,
      highScore: 0,
      turn: 0,
    }),
    getDecodedMessages: async () => [testMessage({})],
    solveMessage: async () => ({
      success: true,
      message: "ok",
      lives: 3,
      gold: 10,
      score: 10,
      highScore: 0,
      turn: 1,
    }),
    getShopItems: async () => [],
    purchaseItem: async () => ({ shoppingSuccess: false, gold: 10, lives: 3, level: 0, turn: 2 }),
    investigateReputation: async () => ({ people: 0, state: 0, underworld: 0 }),
  };
  const service = new GameService(api);

  await service.start();
  const [first] = await service.getMessages();
  await service.solve(first!);
  expect(service.game).toMatchObject({ gold: 10, score: 10, turn: 1 });

  expect(await service.buy(new Item("hpot", "Healing potion", 50))).toBe(false);
  expect(service.game).toMatchObject({ gold: 10, turn: 2 });
  expect(service.isOver).toBe(false);

  await service.investigateReputation();
  expect(service.game.turn).toBe(3);
});

test("GameService resumes a game that is already in progress", () => {
  const game = { gameId: "g9", lives: 2, gold: 40, level: 1, score: 120, highScore: 0, turn: 14 };
  const service = new GameService({} as GameApi, game);

  expect(service.game).toEqual(game);
  expect(service.isOver).toBe(false);
});
