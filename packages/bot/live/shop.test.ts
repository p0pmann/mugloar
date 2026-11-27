import { expect, test } from "vitest";
import { TestRun } from "./test-run";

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
