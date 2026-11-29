import type { Situation } from "../action";

export type Condition = (situation: Situation) => boolean;

type Joiner = "and" | "or";

const joinerOf = new WeakMap<Condition, Joiner>();

export function named<Check extends (situation: Situation) => unknown>(
  name: string,
  check: Check,
): Check {
  return Object.defineProperty(check, "name", { value: name });
}

const joined = (joiner: Joiner, conditions: Condition[], holds: Condition) => {
  const combined = named(
    conditions.map((part) => nameWithin(part, joiner)).join(` ${joiner} `),
    holds,
  );
  joinerOf.set(combined, joiner);
  return combined;
};

const nameWithin = (condition: Condition, joiner?: Joiner) => {
  const inner = joinerOf.get(condition);
  return inner !== undefined && inner !== joiner ? `(${condition.name})` : condition.name;
};

export const all = (...conditions: Condition[]): Condition =>
  joined("and", conditions, (situation) => conditions.every((part) => part(situation)));

export const any = (...conditions: Condition[]): Condition =>
  joined("or", conditions, (situation) => conditions.some((part) => part(situation)));

export const not = (negated: Condition): Condition =>
  named(`not ${nameWithin(negated)}`, (situation) => !negated(situation));
