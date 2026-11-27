import { expect, test } from "vitest";
import { Item } from "./item";
import { Shop } from "./shop";

test("the shop finds the healing potion and the upgrades", () => {
  const shop = Shop.from([
    { id: "hpot", name: "Healing potion", cost: 50 },
    { id: "cs", name: "Claw Sharpening", cost: 100 },
    { id: "ch", name: "Claw Honing", cost: 300 },
    { id: "new", name: "Never seen before", cost: 70 },
  ]);
  expect(shop.healingPotion?.id).toBe("hpot");
  expect(shop.upgrades.map((item) => item.id)).toEqual(["cs", "ch"]);
});

test("the shop has no healing potion if it is not listed", () => {
  expect(new Shop([new Item("cs", "Claw Sharpening", 100)]).healingPotion).toBeUndefined();
});
