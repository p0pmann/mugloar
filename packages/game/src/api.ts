import { match } from "ts-pattern";
import { z } from "zod";

export const Encryption = {
  Base64: 1,
  Rot13: 2,
} as const;

export type Encryption = (typeof Encryption)[keyof typeof Encryption];

export const GameSchema = z.object({
  gameId: z.string(),
  lives: z.number(),
  gold: z.number(),
  level: z.number(),
  score: z.number(),
  highScore: z.number(),
  turn: z.number(),
});

export type Game = z.infer<typeof GameSchema>;

export const MessageSchema = z.object({
  adId: z.string(),
  message: z.string(),
  reward: z.number(),
  expiresIn: z.number(),
  probability: z.string(),
  encrypted: z
    .union([z.literal(Encryption.Base64), z.literal(Encryption.Rot13)])
    .nullable()
    .catch(null),
});

export type Message = z.infer<typeof MessageSchema>;

export const SolveResultSchema = z.object({
  success: z.boolean(),
  lives: z.number(),
  gold: z.number(),
  score: z.number(),
  highScore: z.number(),
  turn: z.number(),
  message: z.string(),
});

export type SolveResult = z.infer<typeof SolveResultSchema>;

export const ShopItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  cost: z.number(),
});

export type ShopItem = z.infer<typeof ShopItemSchema>;

export const PurchaseResultSchema = z.object({
  shoppingSuccess: z.boolean(),
  gold: z.number(),
  lives: z.number(),
  level: z.number(),
  turn: z.number(),
});

export type PurchaseResult = z.infer<typeof PurchaseResultSchema>;

export const ReputationSchema = z.object({
  people: z.number(),
  state: z.number(),
  underworld: z.number(),
});

export type Reputation = z.infer<typeof ReputationSchema>;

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

export type Fetch = (url: string, init: RequestInit) => Promise<Response>;

export interface HttpGameApiOptions {
  baseUrl?: string;
  minMillisecondsBetweenRequests?: number;
  rateLimitRetryDelaysMs?: number[];
  fetch?: Fetch;
  sleep?: (milliseconds: number) => Promise<void>;
  onRateLimited?: (retryInMs: number) => void;
}

const TOO_MANY_REQUESTS = 429;

export class HttpGameApi implements GameApi {
  readonly #baseUrl: string;
  readonly #minMillisecondsBetweenRequests: number;
  readonly #rateLimitRetryDelaysMs: number[];
  readonly #fetch: Fetch;
  readonly #sleep: (milliseconds: number) => Promise<void>;
  readonly #onRateLimited: (retryInMs: number) => void;
  #nextRequestAllowedAt = 0;

  constructor(options: HttpGameApiOptions = {}) {
    this.#baseUrl = options.baseUrl ?? "https://dragonsofmugloar.com/api/v2";
    this.#minMillisecondsBetweenRequests = options.minMillisecondsBetweenRequests ?? 150;
    this.#rateLimitRetryDelaysMs = options.rateLimitRetryDelaysMs ?? [5_000, 20_000, 60_000];
    this.#fetch = options.fetch ?? ((url, init) => fetch(url, init));
    this.#sleep = options.sleep ?? sleep;
    this.#onRateLimited = options.onRateLimited ?? (() => {});
  }

  startGame(): Promise<Game> {
    return this.request("POST", "/game/start", GameSchema);
  }

  async getDecodedMessages(gameId: string): Promise<Message[]> {
    const messages = await this.request("GET", urlPath(gameId, "messages"), MessageSchema.array());
    return messages.map(decodeMessage);
  }

  solveMessage(gameId: string, adId: string): Promise<SolveResult> {
    return this.request("POST", urlPath(gameId, "solve", adId), SolveResultSchema);
  }

  getShopItems(gameId: string): Promise<ShopItem[]> {
    return this.request("GET", urlPath(gameId, "shop"), ShopItemSchema.array());
  }

  purchaseItem(gameId: string, itemId: string): Promise<PurchaseResult> {
    return this.request("POST", urlPath(gameId, "shop", "buy", itemId), PurchaseResultSchema);
  }

  investigateReputation(gameId: string): Promise<Reputation> {
    return this.request("POST", urlPath(gameId, "investigate", "reputation"), ReputationSchema);
  }

  private async request<T>(method: "GET" | "POST", path: string, schema: z.ZodType<T>): Promise<T> {
    for (let attempt = 0; ; attempt++) {
      await this.waitForRequestSlot();
      const response = await this.#fetch(this.#baseUrl + path, { method });
      if (response.ok) return schema.parse(await response.json());
      const retryDelay = this.#rateLimitRetryDelaysMs[attempt];
      if (response.status !== TOO_MANY_REQUESTS || retryDelay === undefined) {
        throw new ApiError(response.status, method, path, await response.text());
      }
      this.#onRateLimited(retryDelay);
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
    .with(Encryption.Base64, () => decodeBase64(value))
    .with(Encryption.Rot13, () => rot13(value))
    .otherwise(() => value);

function decodeBase64(value: string): string {
  const bytes = Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function rot13(value: string): string {
  return value.replaceAll(/[a-z]/gi, (char) => {
    const alphabetStart = char <= "Z" ? 65 : 97;
    return String.fromCodePoint(((char.charCodeAt(0) - alphabetStart + 13) % 26) + alphabetStart);
  });
}

const sleep = (milliseconds: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, milliseconds));

const urlPath = (...segments: string[]) => `/${segments.map(encodeURIComponent).join("/")}`;
