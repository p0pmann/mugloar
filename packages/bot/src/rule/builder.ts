import type { Message } from "@mugloar/game/api";
import type { Item } from "@mugloar/game/item";
import type { Action, Rule, Situation, Strategy } from "../action";
import type { Condition } from "./condition";
import type { Picker } from "./picker";

class RuleBuilder {
  constructor(
    private readonly start: string,
    private readonly applies: (situation: Situation) => boolean,
  ) {}

  solve(job: Picker<Message>): Rule {
    return this.rule(`solve(${job.name})`, (situation) => {
      const message = job.pick(situation);
      return message ? { kind: "solve", message } : undefined;
    });
  }

  buy(wanted: Picker<Item>): Rule {
    return this.rule(`buy(${wanted.name})`, (situation) => {
      const item = wanted.pick(situation);
      const canStillBuy = !situation.memory.purchaseFailedSinceLastAttempt;
      return item && canStillBuy ? { kind: "buy", item } : undefined;
    });
  }

  wait(): Rule {
    return this.rule("wait()", () => ({ kind: "wait" }));
  }

  checkReputation(): Rule {
    return this.rule("checkReputation()", () => ({ kind: "checkReputation" }));
  }

  private rule(ending: string, act: (situation: Situation) => Action | undefined): Rule {
    return {
      name: `${this.start}.${ending}`,
      apply: (situation) => (this.applies(situation) ? act(situation) : undefined),
    };
  }
}

export const when = (required: Condition) =>
  new RuleBuilder(`when(${required.name})`, required.holds);

export const always = new RuleBuilder("always", () => true);

export const strategy = (...rules: Rule[]): Strategy => rules;
