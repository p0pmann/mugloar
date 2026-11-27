import type { ShopItem } from "./api";
import { Item } from "./item";

export class Shop {
  constructor(readonly items: readonly Item[]) {}

  static from(items: ShopItem[]): Shop {
    return new Shop(items.map((item) => Item.from(item)));
  }

  get healingPotion(): Item | undefined {
    return this.items.find((item) => item.isHealingPotion);
  }

  get upgrades(): Item[] {
    return this.items.filter((item) => item.isUpgrade);
  }
}
