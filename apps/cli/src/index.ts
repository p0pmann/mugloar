import { join } from "node:path";
import { Bot } from "@mugloar/bot/bot";
import { JsonGameLog } from "@mugloar/bot/game-log";
import { DEFAULT_STRATEGY, MEASURE_REPUTATION_STRATEGY } from "@mugloar/bot/strategies";
import { HttpGameApi } from "@mugloar/game/api";
import { GameService } from "@mugloar/game/service";

const strategy = process.argv.includes("--measure-reputation")
  ? MEASURE_REPUTATION_STRATEGY
  : DEFAULT_STRATEGY;
const log = new JsonGameLog(join(import.meta.dir, "../logs/games"));
const bot = new Bot(new GameService(new HttpGameApi()), { strategy, log });

const game = await bot.play();
console.log(`Game ${game.gameId} over: score=${game.score} turn=${game.turn} log=${log.path}`);
console.table(Object.fromEntries(bot.memory.attemptsByAdType));
console.log("Items bought:", Object.fromEntries(bot.memory.itemsBought));
console.log("Estimated reputation:", bot.memory.estimatedReputation);
console.log("Measured reputation change per attempt:");
console.table(bot.memory.reputationChanges.averageChangePerAttempt());
