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
