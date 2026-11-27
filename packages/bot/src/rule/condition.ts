import type { Situation } from "../action";

type Check = (situation: Situation) => boolean;
type Operator = "and" | "or";

export class Condition {
  constructor(
    readonly name: string,
    readonly holds: Check,
    private readonly joinedBy?: Operator,
  ) {}

  and(other: Condition): Condition {
    return new Condition(
      `${this.nameWithin("and")} and ${other.nameWithin("and")}`,
      (situation) => this.holds(situation) && other.holds(situation),
      "and",
    );
  }

  or(other: Condition): Condition {
    return new Condition(
      `${this.nameWithin("or")} or ${other.nameWithin("or")}`,
      (situation) => this.holds(situation) || other.holds(situation),
      "or",
    );
  }

  nameWithin(operator?: Operator): string {
    const needsBrackets = this.joinedBy !== undefined && this.joinedBy !== operator;
    return needsBrackets ? `(${this.name})` : this.name;
  }
}

export const condition = (name: string, holds: Check) => new Condition(name, holds);

export const not = (negated: Condition) =>
  condition(`not ${negated.nameWithin()}`, (situation) => !negated.holds(situation));
