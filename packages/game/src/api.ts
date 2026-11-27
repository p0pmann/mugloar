import { match } from "ts-pattern";

export interface Game {
  gameId: string;
  lives: number;
  gold: number;
  level: number;
  score: number;
  highScore: number;
  turn: number;
}

export const Encryption = {
  Base64: 1,
  Rot13: 2,
} as const;

export type Encryption = (typeof Encryption)[keyof typeof Encryption];

export interface Message {
  adId: string;
  message: string;
  reward: number;
  expiresIn: number;
  probability: string;
  encrypted: Encryption | null;
}

export interface SolveResult {
  success: boolean;
  lives: number;
  gold: number;
  score: number;
  highScore: number;
  turn: number;
  message: string;
}

export interface ShopItem {
  id: string;
  name: string;
  cost: number;
}

export interface PurchaseResult {
  shoppingSuccess: boolean;
  gold: number;
  lives: number;
  level: number;
  turn: number;
}

export interface Reputation {
  people: number;
  state: number;
  underworld: number;
}

export interface GameApi {
  startGame(): Promise<Game>;
  getDecodedMessages(gameId: string): Promise<Message[]>;
  solveMessage(gameId: string, adId: string): Promise<SolveResult>;
  getShopItems(gameId: string): Promise<ShopItem[]>;
  purchaseItem(gameId: string, itemId: string): Promise<PurchaseResult>;
  investigateReputation(gameId: string): Promise<Reputation>;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly method: string,
    readonly path: string,
    readonly body: string,
  ) {
    super(`${method} ${path} failed with ${status}`);
    this.name = "ApiError";
  }
}

export interface HttpGameApiOptions {
  baseUrl?: string;
  minMillisecondsBetweenRequests?: number;
  rateLimitRetryDelaysMs?: number[];
  fetch?: typeof fetch;
  sleep?: (milliseconds: number) => Promise<void>;
}

const TOO_MANY_REQUESTS = 429;

export class HttpGameApi implements GameApi {
  readonly #baseUrl: string;
  readonly #minMillisecondsBetweenRequests: number;
  readonly #rateLimitRetryDelaysMs: number[];
  readonly #fetch: typeof fetch;
  readonly #sleep: (milliseconds: number) => Promise<void>;
  #nextRequestAllowedAt = 0;

  constructor(options: HttpGameApiOptions = {}) {
    this.#baseUrl = options.baseUrl ?? "https://dragonsofmugloar.com/api/v2";
    this.#minMillisecondsBetweenRequests = options.minMillisecondsBetweenRequests ?? 150;
    this.#rateLimitRetryDelaysMs = options.rateLimitRetryDelaysMs ?? [5_000, 20_000, 60_000];
    this.#fetch = options.fetch ?? fetch;
    this.#sleep = options.sleep ?? sleep;
  }

  startGame(): Promise<Game> {
    return this.request("POST", "/game/start");
  }

  async getDecodedMessages(gameId: string): Promise<Message[]> {
    const messages = await this.request<Message[]>("GET", urlPath(gameId, "messages"));
    return messages.map(decodeMessage);
  }

  solveMessage(gameId: string, adId: string): Promise<SolveResult> {
    return this.request("POST", urlPath(gameId, "solve", adId));
  }

  getShopItems(gameId: string): Promise<ShopItem[]> {
    return this.request("GET", urlPath(gameId, "shop"));
  }

  purchaseItem(gameId: string, itemId: string): Promise<PurchaseResult> {
    return this.request("POST", urlPath(gameId, "shop", "buy", itemId));
  }

  investigateReputation(gameId: string): Promise<Reputation> {
    return this.request("POST", urlPath(gameId, "investigate", "reputation"));
  }

  private async request<T>(method: "GET" | "POST", path: string): Promise<T> {
    for (let attempt = 0; ; attempt++) {
      await this.waitForRequestSlot();
      const response = await this.#fetch(this.#baseUrl + path, { method });
      if (response.ok) return (await response.json()) as T;
      const retryDelay = this.#rateLimitRetryDelaysMs[attempt];
      if (response.status !== TOO_MANY_REQUESTS || retryDelay === undefined) {
        throw new ApiError(response.status, method, path, await response.text());
      }
      await this.#sleep(retryDelay);
    }
  }

  private async waitForRequestSlot(): Promise<void> {
    const now = Date.now();
    const waitFor = this.#nextRequestAllowedAt - now;
    this.#nextRequestAllowedAt =
      Math.max(now, this.#nextRequestAllowedAt) + this.#minMillisecondsBetweenRequests;
    if (waitFor > 0) await this.#sleep(waitFor);
  }
}

export function decodeMessage(message: Message): Message {
  const decode = (value: string) => decodeField(value, message.encrypted);
  return {
    ...message,
    adId: decode(message.adId),
    message: decode(message.message),
    probability: decode(message.probability),
  };
}

const decodeField = (value: string, encryption: Encryption | null): string =>
  match(encryption)
    .with(Encryption.Base64, () => Buffer.from(value, "base64").toString("utf8"))
    .with(Encryption.Rot13, () => rot13(value))
    .otherwise(() => value);

function rot13(value: string): string {
  return value.replaceAll(/[a-z]/gi, (char) => {
    const alphabetStart = char <= "Z" ? 65 : 97;
    return String.fromCodePoint(((char.charCodeAt(0) - alphabetStart + 13) % 26) + alphabetStart);
  });
}

const sleep = (milliseconds: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, milliseconds));

const urlPath = (...segments: string[]) => `/${segments.map(encodeURIComponent).join("/")}`;
