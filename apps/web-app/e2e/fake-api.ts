import type {
  Game,
  Message,
  PurchaseResult,
  Reputation,
  ShopItem,
  SolveResult,
} from "@mugloar/game/api";
import type { Page, Route } from "@playwright/test";

const API = "https://dragonsofmugloar.com/api/v2";

const BASE64: Message["encrypted"] = 1;

type ApiResponse = Game | Message[] | ShopItem[] | SolveResult | PurchaseResult | Reputation;

const TEMPLATES: Omit<Message, "adId" | "expiresIn">[] = [
  {
    message: "Escort Godiva Hunt to savannah in Skeletonbrook",
    reward: 47,
    probability: "Walk in the park",
    encrypted: null,
  },
  {
    message: "Steal super awesome diamond from the Prince's tent",
    reward: 159,
    probability: "Playing with fire",
    encrypted: null,
  },
  {
    message: "Investigate Felicia Kerr and find out their relation to the magic crystal",
    reward: 34,
    probability: "Quite likely",
    encrypted: null,
  },
  {
    message: "Create an advertisement campaign for Emma Morris to promote their pet business",
    reward: 18,
    probability: "Piece of cake",
    encrypted: null,
  },
  {
    message: "Help defending in Anyrock from the intruders",
    reward: 21,
    probability: "Hmmm....",
    encrypted: null,
  },
  {
    message: "Kill Thomas Jarvis with a breakfast",
    reward: 212,
    probability: "Suicide mission",
    encrypted: null,
  },
  {
    message: "Help Rajesh Jeffery to write their biographical novel about their turnips",
    reward: 26,
    probability: "Sure thing",
    encrypted: null,
  },
  {
    message: "Help António Perkins to fix their water",
    reward: 9,
    probability: "Piece of cake",
    encrypted: null,
  },
];

const base64 = (value: string) => Buffer.from(value, "utf8").toString("base64");

const SUCCEEDS = new Set(["Sure thing", "Piece of cake", "Walk in the park"]);

const SHOP: ShopItem[] = [
  { id: "hpot", name: "Healing potion", cost: 50 },
  { id: "cs", name: "Claw Sharpening", cost: 100 },
  { id: "gas", name: "Gasoline", cost: 100 },
  { id: "wax", name: "Copper Plating", cost: 100 },
  { id: "tricks", name: "Book of Tricks", cost: 100 },
  { id: "wingpot", name: "Potion of Stronger Wings", cost: 100 },
  { id: "ch", name: "Claw Honing", cost: 300 },
  { id: "rf", name: "Rocket Fuel", cost: 300 },
  { id: "iron", name: "Iron Plating", cost: 300 },
  { id: "mtrix", name: "Book of Megatricks", cost: 300 },
  { id: "wingpotmax", name: "Potion of Awesome Wings", cost: 300 },
];

export interface FakeGameOptions {
  gold?: number;
  lives?: number;
  score?: number;
  encryptFirstAd?: boolean;
}

export class FakeGame {
  gameId = "fake-game";
  lives: number;
  gold: number;
  level = 0;
  score = 0;
  turn = 0;
  reputation: Reputation = { people: 0, state: 0, underworld: 0 };
  requests: string[] = [];
  #ads: Message[] = [];
  #nextAd = 0;

  constructor(private readonly options: FakeGameOptions = {}) {
    this.lives = options.lives ?? 3;
    this.gold = options.gold ?? 0;
    this.score = options.score ?? 0;
    this.#refill();
  }

  async install(page: Page) {
    await page.route(`${API}/**`, (route) => this.#handle(route));
  }

  #handle(route: Route) {
    const request = route.request();
    const path = request.url().slice(API.length);
    this.requests.push(`${request.method()} ${path}`);
    const [, first, second, third, fourth] = path.split("/");

    if (first === "game" && second === "start") return this.#json(route, this.#game());
    if (second === "messages")
      return this.#json(
        route,
        this.#ads.map((ad, index) => this.#encode(ad, index)),
      );
    if (second === "shop" && !third) return this.#json(route, SHOP);
    if (second === "shop" && third === "buy" && fourth) return this.#json(route, this.#buy(fourth));
    if (second === "solve" && third) return this.#solve(route, third);
    if (second === "investigate") {
      this.#passTurn();
      return this.#json(route, this.reputation);
    }
    return route.fulfill({ status: 404, body: "Not found" });
  }

  #json(route: Route, body: ApiResponse) {
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify(body),
    });
  }

  #game(): Game {
    return {
      gameId: this.gameId,
      lives: this.lives,
      gold: this.gold,
      level: this.level,
      score: this.score,
      highScore: 0,
      turn: this.turn,
    };
  }

  #encode(ad: Message, index: number): Message {
    if (!this.options.encryptFirstAd || index !== 0) return ad;
    return {
      ...ad,
      adId: base64(ad.adId),
      message: base64(ad.message),
      probability: base64(ad.probability),
      encrypted: BASE64,
    };
  }

  #solve(route: Route, adId: string) {
    const ad = this.#ads.find((candidate) => candidate.adId === adId);
    if (!ad || this.lives <= 0) return route.fulfill({ status: 400, body: "Bad Request" });
    const success = SUCCEEDS.has(ad.probability);
    if (success) {
      this.gold += ad.reward;
      this.score += ad.reward;
    } else {
      this.lives -= 1;
    }
    this.#ads = this.#ads.filter((candidate) => candidate !== ad);
    this.#passTurn();
    return this.#json(route, {
      success,
      lives: this.lives,
      gold: this.gold,
      score: this.score,
      highScore: this.score,
      turn: this.turn,
      message: success
        ? "You successfully solved the mission!"
        : "You have failed. You lost a life.",
    } satisfies SolveResult);
  }

  #buy(itemId: string): PurchaseResult {
    const item = SHOP.find((candidate) => candidate.id === itemId);
    const shoppingSuccess = item !== undefined && this.gold >= item.cost;
    if (item && shoppingSuccess) {
      this.gold -= item.cost;
      if (item.id === "hpot") this.lives += 1;
      else this.level += 1;
    }
    this.#passTurn();
    return {
      shoppingSuccess,
      gold: this.gold,
      lives: this.lives,
      level: this.level,
      turn: this.turn,
    };
  }

  #passTurn() {
    this.turn += 1;
    this.#ads = this.#ads
      .map((ad) => ({ ...ad, expiresIn: ad.expiresIn - 1 }))
      .filter((ad) => ad.expiresIn > 0);
    this.#refill();
  }

  #refill() {
    while (this.#ads.length < TEMPLATES.length) {
      const template = TEMPLATES[this.#nextAd % TEMPLATES.length];
      if (!template) break;
      this.#ads.push({
        ...template,
        adId: `ad-${this.#nextAd}`,
        expiresIn: 3 + (this.#nextAd % 5),
      });
      this.#nextAd += 1;
    }
  }
}
