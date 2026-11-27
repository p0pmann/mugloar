import type { Game } from "@mugloar/game/api";
import type { GameService } from "@mugloar/game/service";
import { match } from "ts-pattern";
import { type Action, decide, type Strategy } from "./action";
import { type ActionResult, type GameLog, noGameLog } from "./game-log";
import { BotMemory } from "./memory";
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
      this.#log.performed(await this.perform(decision.action));
    }

    this.#log.over(this.service.game);
    return this.service.game;
  }

  private perform(action: Action): Promise<ActionResult> {
    return match(action)
      .with({ kind: "solve" }, async ({ message }) => {
        const result = await this.service.solve(message);
        this.memory.solved(message, result.success);
        return { success: result.success, message: result.message };
      })
      .with({ kind: "buy" }, async ({ item }) => {
        const success = await this.service.buy(item);
        this.memory.bought(item, success);
        return { success };
      })
      .with({ kind: "checkReputation" }, async () => {
        const reputation = await this.service.investigateReputation();
        this.memory.checkedReputation(reputation);
        return { reputation };
      })
      .with({ kind: "wait" }, async () => {
        const reputation = await this.service.investigateReputation();
        this.memory.waited(reputation);
        return { reputation };
      })
      .exhaustive();
  }
}
