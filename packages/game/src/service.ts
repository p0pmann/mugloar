import type { Game, GameApi, Message, Reputation, SolveResult } from "./api";
import type { Item } from "./item";
import { Shop } from "./shop";

export class GameService {
  #game: Game | undefined;

  constructor(
    private readonly api: GameApi,
    game?: Game,
  ) {
    this.#game = game;
  }

  get game(): Readonly<Game> {
    if (!this.#game) throw new Error("Game not started");
    return this.#game;
  }

  get isOver(): boolean {
    return this.game.lives <= 0;
  }

  async start(): Promise<Readonly<Game>> {
    this.#game = await this.api.startGame();
    return this.#game;
  }

  getMessages(): Promise<Message[]> {
    return this.api.getDecodedMessages(this.game.gameId);
  }

  async solve(message: Message): Promise<SolveResult> {
    const result = await this.api.solveMessage(this.game.gameId, message.adId);
    const { lives, gold, score, highScore, turn } = result;
    this.#game = { ...this.game, lives, gold, score, highScore, turn };
    return result;
  }

  async getShop(): Promise<Shop> {
    return Shop.from(await this.api.getShopItems(this.game.gameId));
  }

  async buy(item: Item): Promise<boolean> {
    const { shoppingSuccess, ...stats } = await this.api.purchaseItem(this.game.gameId, item.id);
    this.#game = { ...this.game, ...stats };
    return shoppingSuccess;
  }

  async investigateReputation(): Promise<Reputation> {
    const reputation = await this.api.investigateReputation(this.game.gameId);
    this.#game = { ...this.game, turn: this.game.turn + 1 };
    return reputation;
  }
}
