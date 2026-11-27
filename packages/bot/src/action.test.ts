import { expect, test } from "vitest";
import { decide, type Rule } from "./action";
import { testSituation } from "./test-fixtures";

const passes: Rule = { name: "passes", apply: () => undefined };
const waits: Rule = { name: "waits", apply: () => ({ kind: "wait" }) };
const checks: Rule = { name: "checks", apply: () => ({ kind: "checkReputation" }) };

test("decide uses the first rule that returns an action and names it", () => {
  expect(decide([passes, waits, checks], testSituation())).toEqual({
    rule: "waits",
    action: { kind: "wait" },
  });
});

test("decide fails loudly when no rule in the strategy applies", () => {
  expect(() => decide([passes], testSituation({ turn: 7 }))).toThrow(
    "No rule in the strategy applies on turn 7 with 0 ads",
  );
});
