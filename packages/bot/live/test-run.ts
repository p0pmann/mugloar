import { pickSafest } from "../src/choices";
import { isDiamondSteal, isHopeless } from "@mugloar/game/ads";
import { HttpGameApi, type Message, type Reputation, type SolveResult } from "@mugloar/game/api";
import { GameService } from "@mugloar/game/service";

export interface MeasuredAttempt {
  result: SolveResult;
  before: Reputation;
  after: Reputation;
}

const MAX_CONSECUTIVE_WAITS = 10;

type TurnOutcome = "acted" | "waited";

export class TestRun {
  private constructor(readonly service: GameService) {}

  static async start(): Promise<TestRun> {
    const service = new GameService(new HttpGameApi());
    await service.start();
    return new TestRun(service);
  }

  async playSafelyUntilAdAppears(
    isWanted: (message: Message) => boolean,
    maxActions = 150,
  ): Promise<Message | undefined> {
    let consecutiveWaits = 0;
    for (let action = 0; action < maxActions && !this.service.isOver; action++) {
      const availableMessages = await this.service.getMessages();
      const wanted = pickSafest(
        availableMessages.filter(
          (message) =>
            isWanted(message) && !isHopeless(message) && outlastsReputationCheck(message),
        ),
      );
      if (wanted) return wanted;
      const outcome = await this.playOneSafeTurn(
        availableMessages.filter((message) => !isWanted(message)),
      );
      consecutiveWaits = outcome === "waited" ? consecutiveWaits + 1 : 0;
      if (consecutiveWaits >= MAX_CONSECUTIVE_WAITS) break;
    }
    return undefined;
  }

  async playSafelyUntilGold(gold: number, maxActions = 300): Promise<boolean> {
    let consecutiveWaits = 0;
    for (let action = 0; action < maxActions && !this.service.isOver; action++) {
      if (this.service.game.gold >= gold) return true;
      const outcome = await this.playOneSafeTurn(await this.service.getMessages());
      consecutiveWaits = outcome === "waited" ? consecutiveWaits + 1 : 0;
      if (consecutiveWaits >= MAX_CONSECUTIVE_WAITS) break;
    }
    return this.service.game.gold >= gold;
  }

  private async playOneSafeTurn(candidates: Message[]): Promise<TurnOutcome> {
    if (this.service.game.lives === 1 && (await this.buyHealingPotionIfAffordable())) {
      return "acted";
    }
    const safeJob = pickSafest(
      candidates.filter((message) => !isDiamondSteal(message) && !isHopeless(message)),
    );
    if (!safeJob) {
      await this.service.investigateReputation();
      return "waited";
    }
    await this.service.solve(safeJob);
    return "acted";
  }

  async attemptMeasuringReputation(message: Message): Promise<MeasuredAttempt> {
    const before = await this.service.investigateReputation();
    const result = await this.service.solve(message);
    const after = await this.service.investigateReputation();
    return { result, before, after };
  }

  private async buyHealingPotionIfAffordable(): Promise<boolean> {
    const potion = (await this.service.getShop()).healingPotion;
    if (!potion || this.service.game.gold < potion.cost) return false;
    return this.service.buy(potion);
  }
}

const outlastsReputationCheck = (message: Message) => message.expiresIn > 1;
