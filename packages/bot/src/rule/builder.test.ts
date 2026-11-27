import { expect, test } from "vitest";
import { easy, memoryAfter, potion, testSituation } from "../test-fixtures";
import { always, when } from "./builder";
import { condition } from "./condition";
import { picker } from "./picker";

const yes = condition("yes", () => true);
const no = condition("no", () => false);
const firstJob = picker("firstJob", ({ messages }) => messages[0]);
const anyPotion = picker("anyPotion", () => potion);

test("a rule applies when its condition holds and its picker finds something", () => {
  const rule = when(yes).solve(firstJob);
  expect(rule.name).toBe("when(yes).solve(firstJob)");
  expect(rule.apply(testSituation({}, [easy]))).toEqual({ kind: "solve", message: easy });
  expect(rule.apply(testSituation())).toBeUndefined();
  expect(
    when(no)
      .solve(firstJob)
      .apply(testSituation({}, [easy])),
  ).toBeUndefined();
});

test("rules can wait, check reputation and apply always", () => {
  expect(always.wait().name).toBe("always.wait()");
  expect(always.wait().apply(testSituation())).toEqual({ kind: "wait" });
  expect(when(yes).checkReputation().apply(testSituation())).toEqual({ kind: "checkReputation" });
  expect(when(no).checkReputation().apply(testSituation())).toBeUndefined();
});

test("buying stops after a failed purchase until the next attempt", () => {
  const rule = always.buy(anyPotion);
  expect(rule.apply(testSituation())).toEqual({ kind: "buy", item: potion });
  const failed = memoryAfter((memory) => memory.bought(potion, false));
  expect(rule.apply(testSituation({}, [], failed))).toBeUndefined();
});
