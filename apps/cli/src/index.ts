import { join } from "node:path";
import { Bot } from "@mugloar/bot/bot";
import { JsonGameLog } from "@mugloar/bot/json-game-log";
import {
  DEFAULT_STRATEGY,
  MEASURE_REPUTATION_STRATEGY,
  RAISE_PEOPLE_REPUTATION_STRATEGY,
  TEST_DIAMOND_STEALS_STRATEGY,
} from "@mugloar/bot/strategies";
import { HttpGameApi } from "@mugloar/game/api";
import { GameService } from "@mugloar/game/service";

const STRATEGIES_BY_FLAG = {
  "--measure-reputation": MEASURE_REPUTATION_STRATEGY,
  "--test-diamond-steals": TEST_DIAMOND_STEALS_STRATEGY,
  "--raise-people-reputation": RAISE_PEOPLE_REPUTATION_STRATEGY,
};
const strategy =
  Object.entries(STRATEGIES_BY_FLAG).find(([flag]) => process.argv.includes(flag))?.[1] ??
  DEFAULT_STRATEGY;
const log = new JsonGameLog(join(import.meta.dir, "../logs/games"));
const bot = new Bot(new GameService(new HttpGameApi()), { strategy, log });

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    log.flush();
    process.exit(1);
  });
}

const game = await bot.play();
console.log(`Game ${game.gameId} over: score=${game.score} turn=${game.turn} log=${log.path}`);
console.table(Object.fromEntries(bot.memory.attemptsByAdType));
console.log("Items bought:", Object.fromEntries(bot.memory.itemsBought));
console.log("Estimated reputation:", bot.memory.estimatedReputation);
console.log("Measured reputation change per attempt:");
console.table(bot.memory.reputationChanges.averageChangePerAttempt());
