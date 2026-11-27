import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { adTypeOf } from "@mugloar/game/ad-type-mapper";
import type { Game, Message, Reputation } from "@mugloar/game/api";
import type { Shop } from "@mugloar/game/shop";
import { match, P } from "ts-pattern";
import type { Action, Decision, Situation } from "./action";

export type ActionResult = { success: boolean; message?: string } | { reputation: Reputation };

export interface GameLog {
  started(game: Readonly<Game>): void;
  sawShop(shop: Shop, game: Readonly<Game>): void;
  decided(situation: Situation, decision: Decision): void;
  performed(result: ActionResult): void;
  over(game: Readonly<Game>): void;
}

export const noGameLog: GameLog = {
  started: () => {},
  sawShop: () => {},
  decided: () => {},
  performed: () => {},
  over: () => {},
};

interface GameRecord {
  id: number;
  gameId: string;
  startedAt: string;
  shops: ShopRecord[];
  turns: TurnRecord[];
  over?: Pick<Game, "turn" | "score" | "level" | "gold" | "lives">;
}

type DecisionRecord = ReturnType<typeof toDecisionRecord>;
type TurnRecord = DecisionRecord & ReturnType<typeof toResultRecord>;

const SAVES_EVERY_TURN_UNTIL_TURN = 300;
const SAVES_EVERY_N_TURNS_AFTERWARDS = 100;

interface ShopRecord {
  fromTurn: number;
  items: { id: string; cost: number }[];
}

export class JsonGameLog implements GameLog {
  #path = "";
  #record: GameRecord | undefined;
  #pendingDecision: DecisionRecord | undefined;

  constructor(
    private readonly directory: string,
    private readonly now = () => new Date(),
  ) {
    mkdirSync(directory, { recursive: true });
  }

  get path(): string {
    return this.#path;
  }

  started(game: Readonly<Game>): void {
    const id = nextLogId(this.directory);
    this.#path = join(this.directory, `${String(id).padStart(4, "0")}-${game.gameId}.json`);
    this.#record = {
      id,
      gameId: game.gameId,
      startedAt: this.now().toISOString(),
      shops: [],
      turns: [],
    };
    this.save();
  }

  flush(): void {
    if (this.#record) this.save();
  }

  sawShop(shop: Shop, game: Readonly<Game>): void {
    const items = shop.items.map(({ id, cost }) => ({ id, cost }));
    const last = this.record.shops.at(-1);
    if (last && JSON.stringify(last.items) === JSON.stringify(items)) return;
    this.record.shops.push({ fromTurn: game.turn + 1, items });
    this.save();
  }

  decided(situation: Situation, decision: Decision): void {
    this.#pendingDecision = toDecisionRecord(situation, decision);
  }

  performed(result: ActionResult): void {
    if (!this.#pendingDecision) throw new Error("Performed an action without a decision");
    this.record.turns.push({ ...this.#pendingDecision, ...toResultRecord(result) });
    this.#pendingDecision = undefined;
    const turnsLogged = this.record.turns.length;
    const isSavingTurn =
      turnsLogged <= SAVES_EVERY_TURN_UNTIL_TURN ||
      turnsLogged % SAVES_EVERY_N_TURNS_AFTERWARDS === 0;
    if (isSavingTurn) this.save();
  }

  over({ turn, score, level, gold, lives }: Readonly<Game>): void {
    this.record.over = { turn, score, level, gold, lives };
    this.save();
  }

  private get record(): GameRecord {
    if (!this.#record) throw new Error("Game log not started");
    return this.#record;
  }

  private save(): void {
    writeFileSync(this.#path, `${JSON.stringify(this.record, null, 2)}\n`);
  }
}

const LOG_FILE_NAME = /^(\d+)-.+\.json$/;

function nextLogId(directory: string): number {
  const ids = readdirSync(directory).flatMap((name) => {
    const id = LOG_FILE_NAME.exec(name)?.[1];
    return id ? [Number(id)] : [];
  });
  return Math.max(0, ...ids) + 1;
}

function toDecisionRecord({ game, messages, memory }: Situation, decision: Decision) {
  return {
    turn: game.turn + 1,
    lives: game.lives,
    gold: game.gold,
    level: game.level,
    score: game.score,
    estimatedReputation: roundReputation(memory.estimatedReputation),
    board: messages.map((message) => ({
      probability: message.probability,
      type: adTypeOf(message),
      reward: message.reward,
      expiresIn: message.expiresIn,
      text: message.message,
    })),
    rule: decision.rule,
    action: describeAction(decision.action, messages),
  };
}

const toResultRecord = (result: ActionResult) =>
  match(result)
    .with({ reputation: P.select() }, (reputation) => ({ reputation: roundReputation(reputation) }))
    .with({ success: P.boolean }, (outcome) => outcome)
    .exhaustive();

const describeAction = (action: Action, board: Message[]) =>
  match(action)
    .with({ kind: "solve" }, ({ kind, message }) => ({ kind, ad: board.indexOf(message) }))
    .with({ kind: "buy" }, ({ kind, item }) => ({ kind, item: item.id }))
    .with({ kind: P.union("checkReputation", "wait") }, ({ kind }) => ({ kind }))
    .exhaustive();

const roundReputation = ({ people, state, underworld }: Reputation): Reputation => ({
  people: oneDecimal(people),
  state: oneDecimal(state),
  underworld: oneDecimal(underworld),
});

const oneDecimal = (value: number) => Math.round(value * 10) / 10;
