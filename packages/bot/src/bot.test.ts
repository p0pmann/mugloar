import { expect, test } from "vitest";
import { AdType } from "@mugloar/game/ad-type";
import type { GameApi } from "@mugloar/game/api";
import { GameService } from "@mugloar/game/service";
import { testMessage } from "@mugloar/game/test-fixtures";
import { Bot } from "./bot";
import { MAX_CONSECUTIVE_WAITS } from "./conditions";

test("bot buys healing potions at one life only while gold lasts", async () => {
  const calls: string[] = [];
  let state = { gameId: "g1", lives: 1, gold: 60, level: 0, score: 0, highScore: 0, turn: 0 };
  const api: GameApi = {
    startGame: async () => ({ ...state }),
    getDecodedMessages: async () => [testMessage({})],
    solveMessage: async () => {
      calls.push("solve");
      state = { ...state, lives: state.lives - 1, turn: state.turn + 1 };
      return { success: false, message: "failed", ...state };
    },
    getShopItems: async () => [{ id: "hpot", name: "Healing potion", cost: 50 }],
    purchaseItem: async (_gameId, itemId) => {
      calls.push(`buy ${itemId}`);
      state = { ...state, lives: state.lives + 1, gold: state.gold - 50, turn: state.turn + 1 };
      return { shoppingSuccess: true, ...state };
    },
    investigateReputation: async () => ({ people: 0, state: 0, underworld: 0 }),
  };
  const bot = new Bot(new GameService(api));

  const game = await bot.play();

  expect(calls).toEqual(["buy hpot", "solve", "solve"]);
  expect(game).toMatchObject({ lives: 0, gold: 10 });
  expect(bot.memory.attemptsByAdType.get(AdType.Unknown)).toEqual({ attempts: 2, successes: 0 });
});

test("bot upgrades instead of attempting hopeless jobs while it can afford to", async () => {
  const actions: string[] = [];
  let state = { gameId: "g1", lives: 1, gold: 300, level: 0, score: 1000, highScore: 0, turn: 0 };
  const api: GameApi = {
    startGame: async () => ({ ...state }),
    getDecodedMessages: async () => [
      testMessage({ probability: "Suicide mission", message: "Help defending" }),
    ],
    solveMessage: async () => {
      actions.push("solve");
      state = { ...state, lives: state.lives - 1 };
      return { success: false, message: "failed", ...state };
    },
    getShopItems: async () => [
      { id: "hpot", name: "Healing potion", cost: 50 },
      { id: "cs", name: "Claw Sharpening", cost: 100 },
    ],
    purchaseItem: async (_gameId, itemId) => {
      actions.push(`buy ${itemId}`);
      const isPotion = itemId === "hpot";
      state = {
        ...state,
        gold: state.gold - (isPotion ? 50 : 100),
        lives: isPotion ? state.lives + 1 : state.lives,
        level: isPotion ? state.level : state.level + 1,
      };
      return { shoppingSuccess: true, ...state };
    },
    investigateReputation: async () => ({ people: 0, state: 0, underworld: 0 }),
  };

  const game = await new Bot(new GameService(api)).play();

  expect(actions).toEqual(["buy hpot", "buy cs", "buy cs", "solve", "buy hpot", "solve", "solve"]);
  expect(game).toMatchObject({ level: 2, gold: 0, lives: 0 });
});

test("bot waits for attemptable jobs, then ends the game on impossible ones", async () => {
  const actions: string[] = [];
  let lives = 3;
  const api: GameApi = {
    startGame: async () => ({
      gameId: "g1",
      lives,
      gold: 0,
      level: 0,
      score: 0,
      highScore: 0,
      turn: 0,
    }),
    getDecodedMessages: async () => [testMessage({ probability: "Impossible" })],
    solveMessage: async () => {
      actions.push("solve");
      lives -= 1;
      return { success: false, message: "failed", lives, gold: 0, score: 0, highScore: 0, turn: 1 };
    },
    getShopItems: async () => [{ id: "hpot", name: "Healing potion", cost: 50 }],
    purchaseItem: async () => {
      throw new Error("cannot afford anything");
    },
    investigateReputation: async () => {
      actions.push("reputation");
      return { people: 0, state: 0, underworld: 0 };
    },
  };

  const game = await new Bot(new GameService(api)).play();

  expect(actions).toEqual([
    ...Array.from({ length: MAX_CONSECUTIVE_WAITS }, () => "reputation"),
    "solve",
    "solve",
    "reputation",
    "solve",
  ]);
  expect(game.lives).toBe(0);
});

test("bot never attempts diamond steals", async () => {
  const solved: string[] = [];
  let lives = 1;
  const api: GameApi = {
    startGame: async () => ({
      gameId: "g1",
      lives,
      gold: 0,
      level: 0,
      score: 0,
      highScore: 0,
      turn: 0,
    }),
    getDecodedMessages: async () => [
      testMessage({
        adId: "diamond",
        probability: "Piece of cake",
        reward: 300,
        message: "Steal super awesome diamond cat from Tanu Eccleston",
      }),
      testMessage({
        adId: "defend",
        probability: "Gamble",
        reward: 50,
        message: "Help defending the plains",
      }),
    ],
    solveMessage: async (_gameId, adId) => {
      solved.push(adId);
      lives -= 1;
      return { success: false, message: "failed", lives, gold: 0, score: 0, highScore: 0, turn: 1 };
    },
    getShopItems: async () => [],
    purchaseItem: async () => ({ shoppingSuccess: false, gold: 0, lives, level: 0, turn: 1 }),
    investigateReputation: async () => ({ people: 0, state: 0, underworld: 0 }),
  };

  await new Bot(new GameService(api)).play();

  expect(solved).toEqual(["defend"]);
});

function upgradeTimingApi(expiresIn: number, actions: string[]): GameApi {
  let state = { gameId: "g1", lives: 2, gold: 400, level: 0, score: 1000, highScore: 0, turn: 0 };
  return {
    startGame: async () => ({ ...state }),
    getDecodedMessages: async () => [testMessage({ probability: "Piece of cake", expiresIn })],
    solveMessage: async () => {
      actions.push("solve");
      state = { ...state, lives: 0 };
      return { success: false, message: "failed", ...state };
    },
    getShopItems: async () => [
      { id: "hpot", name: "Healing potion", cost: 50 },
      { id: "cs", name: "Claw Sharpening", cost: 100 },
      { id: "ch", name: "Claw Honing", cost: 300 },
    ],
    purchaseItem: async (_gameId, itemId) => {
      actions.push(`buy ${itemId}`);
      state = { ...state, gold: state.gold - 300, level: state.level + 2 };
      return { shoppingSuccess: true, ...state };
    },
    investigateReputation: async () => ({ people: 0, state: 0, underworld: 0 }),
  };
}

test("bot does not upgrade when a simple task would expire meanwhile", async () => {
  const actions: string[] = [];
  await new Bot(new GameService(upgradeTimingApi(1, actions))).play();
  expect(actions).toEqual(["solve"]);
});

test("bot buys the most levels per turn while tasks are waiting", async () => {
  const actions: string[] = [];
  await new Bot(new GameService(upgradeTimingApi(2, actions))).play();
  expect(actions).toEqual(["buy ch", "solve"]);
});
