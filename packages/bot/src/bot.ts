import type { Game } from "@mugloar/game/api";
import type { GameService } from "@mugloar/game/service";
import { decide, type Strategy } from "./action";
import { type GameLog, noGameLog } from "./game-log";
import { BotMemory } from "./memory";
import { performAction } from "./perform";
import { DEFAULT_STRATEGY } from "./strategies";

export interface BotOptions {
  strategy?: Strategy;
  log?: GameLog;
}

export class Bot {
  readonly memory = new BotMemory();
  readonly #strategy: Strategy;
  readonly #log: GameLog;

  constructor(
    private readonly service: GameService,
    options: BotOptions = {},
  ) {
    this.#strategy = options.strategy ?? DEFAULT_STRATEGY;
    this.#log = options.log ?? noGameLog;
  }

  async play(): Promise<Readonly<Game>> {
    await this.service.start();
    this.#log.started(this.service.game);

    while (!this.service.isOver) {
      const shop = await this.service.getShop();
      this.#log.sawShop(shop, this.service.game);
      const situation = {
        game: this.service.game,
        messages: await this.service.getMessages(),
        shop,
        memory: this.memory,
      };
      const decision = decide(this.#strategy, situation);
      this.#log.decided(situation, decision);
      this.#log.performed(await performAction(this.service, this.memory, decision.action));
    }

    this.#log.over(this.service.game);
    return this.service.game;
  }
}
