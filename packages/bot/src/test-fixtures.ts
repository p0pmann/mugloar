import type { Game, Message } from "@mugloar/game/api";
import { Item } from "@mugloar/game/item";
import { Shop } from "@mugloar/game/shop";
import { testMessage } from "@mugloar/game/test-fixtures";
import type { Situation } from "./action";
import { BotMemory } from "./memory";

export const potion = new Item("hpot", "Healing potion", 50);
export const clawSharpening = new Item("cs", "Claw Sharpening", 100);
export const clawHoning = new Item("ch", "Claw Honing", 300);

export function testSituation(
  game: Partial<Game> = {},
  messages: Message[] = [],
  memory = new BotMemory(),
): Situation {
  return {
    game: { gameId: "g1", lives: 3, gold: 0, level: 0, score: 0, highScore: 0, turn: 0, ...game },
    messages,
    shop: new Shop([potion, clawSharpening, clawHoning]),
    memory,
  };
}

export function memoryAfter(record: (memory: BotMemory) => void): BotMemory {
  const memory = new BotMemory();
  record(memory);
  return memory;
}

export const easy = testMessage({ adId: "easy", probability: "Piece of cake", expiresIn: 5 });
export const easyExpiring = testMessage({
  adId: "expiring",
  probability: "Sure thing",
  expiresIn: 1,
});
export const gamble = testMessage({ adId: "gamble", probability: "Gamble" });
export const hopeless = testMessage({ adId: "hopeless", probability: "Suicide mission" });
export const impossible = testMessage({ adId: "impossible", probability: "Impossible" });
export const diamond = testMessage({
  adId: "diamond",
  message: "Steal super awesome diamond cat from Tanu Eccleston",
});
export const longSteal = testMessage({ adId: "steal", message: "Steal dog food", expiresIn: 3 });
export const unattemptable = [impossible, diamond];

export const attemptedOnce = () => memoryAfter((memory) => memory.solved(gamble, true));

export const checkedAfterAttempt = () =>
  memoryAfter((memory) => {
    memory.solved(gamble, true);
    memory.checkedReputation(memory.estimatedReputation);
  });
