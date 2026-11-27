import { expect, test } from "vitest";
import { Item } from "./item";

test("items know their effects", () => {
  const potion = new Item("hpot", "Healing potion", 50);
  expect(potion).toMatchObject({ isHealingPotion: true, isUpgrade: false, levels: 0 });
  expect(potion.knownEffect).toEqual({ lives: 1, levels: 0 });
  expect(new Item("cs", "Claw Sharpening", 100)).toMatchObject({
    isUpgrade: true,
    levels: 1,
  });
  expect(new Item("ch", "Claw Honing", 300)).toMatchObject({
    isUpgrade: true,
    levels: 2,
  });
  expect(new Item("new", "Never seen before", 70)).toMatchObject({
    isUpgrade: false,
    levels: 0,
    knownEffect: undefined,
  });
});

test("an item is built from the shop listing", () => {
  expect(Item.from({ id: "cs", name: "Claw Sharpening", cost: 100 })).toEqual(
    new Item("cs", "Claw Sharpening", 100),
  );
});
