import type { ShopItem } from "./api";

export interface ItemEffect {
  lives: number;
  levels: number;
}

const HEALING_POTION_ID = "hpot";
const ONE_LEVEL: ItemEffect = { lives: 0, levels: 1 };
const TWO_LEVELS: ItemEffect = { lives: 0, levels: 2 };

const KNOWN_ITEM_EFFECTS: Record<string, ItemEffect> = {
  [HEALING_POTION_ID]: { lives: 1, levels: 0 },
  cs: ONE_LEVEL,
  gas: ONE_LEVEL,
  wax: ONE_LEVEL,
  tricks: ONE_LEVEL,
  wingpot: ONE_LEVEL,
  ch: TWO_LEVELS,
  rf: TWO_LEVELS,
  iron: TWO_LEVELS,
  mtrix: TWO_LEVELS,
  wingpotmax: TWO_LEVELS,
};

export class Item implements ShopItem {
  constructor(
    readonly id: string,
    readonly name: string,
    readonly cost: number,
  ) {}

  static from({ id, name, cost }: ShopItem): Item {
    return new Item(id, name, cost);
  }

  get knownEffect(): ItemEffect | undefined {
    return KNOWN_ITEM_EFFECTS[this.id];
  }

  get isHealingPotion(): boolean {
    return this.id === HEALING_POTION_ID;
  }

  get levels(): number {
    return this.knownEffect?.levels ?? 0;
  }

  get isUpgrade(): boolean {
    return this.levels > 0;
  }
}
