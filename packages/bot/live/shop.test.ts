import { expect, test } from "vitest";
import { adTypeOf } from "@mugloar/game/ad-type-mapper";
import type { Message, Reputation } from "@mugloar/game/api";
import { KNOWN_REPUTATION_CHANGE_ON_SUCCESS } from "@mugloar/game/reputation";
import { TestRun } from "./test-run";

const TURNS_TO_WATCH = 30;
const REPUTATION_CHANGES_TO_WATCH = 6;
const MAX_ATTEMPTS = 20;

const shopContents = async (run: TestRun) =>
  (await run.service.getShop()).items.map(({ id, name, cost }) => ({ id, name, cost }));

const changesReputation = (message: Message) => {
  const change = KNOWN_REPUTATION_CHANGE_ON_SUCCESS[adTypeOf(message)];
  return change !== undefined && Object.values(change).some((value) => value !== 0);
};

const sameReputation = (a: Reputation, b: Reputation) =>
  a.people === b.people && a.state === b.state && a.underworld === b.underworld;

test("the shop does not change on its own as turns pass", async () => {
  const run = await TestRun.start();
  const first = await shopContents(run);
  for (let turn = 1; turn <= TURNS_TO_WATCH; turn++) {
    await run.service.investigateReputation();
    expect(await shopContents(run), `shop after turn ${turn}`).toEqual(first);
  }
  expect(run.service.game.turn).toBe(TURNS_TO_WATCH);
});

test("the shop does not change when reputation changes", async ({ skip }) => {
  const run = await TestRun.start();
  const first = await shopContents(run);
  let reputationChanges = 0;
  for (
    let attempt = 0;
    attempt < MAX_ATTEMPTS && reputationChanges < REPUTATION_CHANGES_TO_WATCH;
    attempt++
  ) {
    const ad = await run.playSafelyUntilAdAppears(changesReputation);
    if (!ad) break;
    const { before, after } = await run.attemptMeasuringReputation(ad);
    if (sameReputation(before, after)) continue;
    reputationChanges++;
    expect(await shopContents(run), `shop at reputation ${JSON.stringify(after)}`).toEqual(first);
  }
  if (reputationChanges < REPUTATION_CHANGES_TO_WATCH) {
    skip(`reputation changed only ${reputationChanges} times`);
  }
});

test("every shop item has the effect the bot remembers", async ({ skip }) => {
  const run = await TestRun.start();
  const shop = await run.service.getShop();
  const totalCost = shop.items.reduce((sum, item) => sum + item.cost, 0);

  if (!(await run.playSafelyUntilGold(totalCost))) {
    skip(`could not save ${totalCost} gold`);
    return;
  }

  for (const item of shop.items) {
    const before = { ...run.service.game };
    expect.soft(await run.service.buy(item), `${item.id} purchase`).toBe(true);
    const after = run.service.game;
    expect
      .soft({ lives: after.lives - before.lives, levels: after.level - before.level }, item.id)
      .toEqual(item.knownEffect);
  }
});

test("healing potions keep adding lives above the starting three", async ({ skip }) => {
  const run = await TestRun.start();
  const potion = (await run.service.getShop()).healingPotion;
  if (!potion) {
    skip("the shop has no healing potion");
    return;
  }
  const targetLives = 6;
  if (!(await run.playSafelyUntilGold(potion.cost * targetLives))) {
    skip(`could not save gold for ${targetLives} potions`);
    return;
  }

  while (run.service.game.lives < targetLives) {
    const livesBefore = run.service.game.lives;
    expect(await run.service.buy(potion)).toBe(true);
    expect(run.service.game.lives).toBe(livesBefore + 1);
  }
  expect(run.service.game.lives).toBe(targetLives);
});
