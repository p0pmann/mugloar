import { mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { Item } from "@mugloar/game/item";
import { Shop } from "@mugloar/game/shop";
import { JsonGameLog } from "./json-game-log";
import { easy, gamble, potion, testSituation } from "./test-fixtures";

const game = { gameId: "g1", lives: 3, gold: 60, level: 0, score: 0, highScore: 0, turn: 4 };

test("each game gets its own numbered json file with the situation before every decision", () => {
  const directory = mkdtempSync(join(tmpdir(), "game-log-"));
  const log = new JsonGameLog(directory, () => new Date("2026-11-27T10:00:00Z"));

  log.started(game);
  const situation = testSituation(game, [gamble, easy]);
  log.decided(situation, { rule: "solveSafest", action: { kind: "solve", message: easy } });
  situation.memory.checkedReputation({ people: 9, state: 9, underworld: 9 });
  log.performed({ success: true, message: "You successfully solved the mission!" });
  log.decided(testSituation({ ...game, turn: 5 }, []), {
    rule: "buyPotionAtOneLife",
    action: { kind: "buy", item: potion },
  });
  log.performed({ success: false });
  log.decided(testSituation({ ...game, turn: 6 }, []), {
    rule: "waitWhenNothingAttemptable",
    action: { kind: "wait" },
  });
  log.performed({ reputation: { people: 0.7999999999999999, state: -2, underworld: 0 } });
  log.over({ ...game, lives: 0, turn: 7 });

  expect(readdirSync(directory)).toEqual(["0001-g1.json"]);
  const record = JSON.parse(readFileSync(join(directory, "0001-g1.json"), "utf8"));
  expect(record).toMatchObject({
    id: 1,
    gameId: "g1",
    startedAt: "2026-11-27T10:00:00.000Z",
    over: { turn: 7, lives: 0 },
  });
  expect(record.turns[0]).toEqual({
    turn: 5,
    lives: 3,
    gold: 60,
    level: 0,
    score: 0,
    estimatedReputation: { people: 0, state: 0, underworld: 0 },
    board: [
      { probability: "Gamble", type: "unknown", reward: 10, expiresIn: 5, text: "Help" },
      { probability: "Piece of cake", type: "unknown", reward: 10, expiresIn: 5, text: "Help" },
    ],
    rule: "solveSafest",
    action: { kind: "solve", ad: 1 },
    success: true,
    message: "You successfully solved the mission!",
  });
  expect(record.turns[1]).toMatchObject({ action: { kind: "buy", item: "hpot" }, success: false });
  expect(record.turns[2]).toMatchObject({
    action: { kind: "wait" },
    reputation: { people: 0.8, state: -2, underworld: 0 },
  });

  new JsonGameLog(directory).started({ ...game, gameId: "g2" });
  expect(readdirSync(directory).toSorted()).toEqual(["0001-g1.json", "0002-g2.json"]);
});

test("the shop is recorded at the start and again only when it changes", () => {
  const directory = mkdtempSync(join(tmpdir(), "game-log-"));
  const log = new JsonGameLog(directory);
  log.started(game);
  log.sawShop(new Shop([potion]), game);
  log.sawShop(new Shop([potion]), { ...game, turn: 9 });
  log.sawShop(new Shop([new Item("hpot", "Healing potion", 40)]), { ...game, turn: 20 });

  const record = JSON.parse(readFileSync(join(directory, "0001-g1.json"), "utf8"));
  expect(record.shops).toEqual([
    { fromTurn: 5, items: [{ id: "hpot", cost: 50 }] },
    { fromTurn: 21, items: [{ id: "hpot", cost: 40 }] },
  ]);
});

test("long games are saved every hundred turns and when flushed", () => {
  const directory = mkdtempSync(join(tmpdir(), "game-log-"));
  const log = new JsonGameLog(directory);
  log.started(game);
  const turnsOnDisk = () => JSON.parse(readFileSync(log.path, "utf8")).turns.length;
  for (let turn = 1; turn <= 350; turn++) {
    log.decided(testSituation({ ...game, turn }, []), {
      rule: "waitWhenNothingAttemptable",
      action: { kind: "wait" },
    });
    log.performed({ reputation: { people: 0, state: 0, underworld: 0 } });
  }
  expect(turnsOnDisk()).toBe(300);
  log.flush();
  expect(turnsOnDisk()).toBe(350);
});
