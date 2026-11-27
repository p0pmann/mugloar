import { expect, test } from "vitest";
import { decide } from "../action";
import { MAX_CONSECUTIVE_WAITS } from "../conditions";
import {
  attemptedOnce,
  checkedAfterAttempt,
  clawHoning,
  clawSharpening,
  easy,
  gamble,
  hopeless,
  impossible,
  longSteal,
  memoryAfter,
  potion,
  testSituation,
  unattemptable,
} from "../test-fixtures";
import { DEFAULT_STRATEGY } from "./default";

const decideOn = (...situation: Parameters<typeof testSituation>) =>
  decide(DEFAULT_STRATEGY, testSituation(...situation));

test("checks reputation before an attempt that could end the game", () => {
  expect(decideOn({ lives: 1, gold: 49 }, [easy], attemptedOnce())).toEqual({
    rule: "when(nextFailureEndsGame and reputationMayHaveChanged).checkReputation()",
    action: { kind: "checkReputation" },
  });
});

test("ends the game on the least dangerous job after waiting too long", () => {
  const waited = memoryAfter((memory) => {
    for (let wait = 0; wait < MAX_CONSECUTIVE_WAITS; wait++) {
      memory.waited(memory.estimatedReputation);
    }
  });
  expect(decideOn({}, [impossible], waited)).toEqual({
    rule: "when(waitedTooLong).solve(leastDangerousJob)",
    action: { kind: "solve", message: impossible },
  });
});

test("drinks a potion before upgrading at one life", () => {
  expect(decideOn({ lives: 1, gold: 400 }, [easy])).toEqual({
    rule: "when(atOneLife).buy(healingPotion)",
    action: { kind: "buy", item: potion },
  });
});

test("upgrades before solving unless a safe job expires now", () => {
  expect(decideOn({ gold: 350 }, [easy])).toEqual({
    rule: "when(not safeJobExpiresNow).buy(upgradeWorthATurn)",
    action: { kind: "buy", item: clawHoning },
  });
  expect(decideOn({ gold: 350 }, [{ ...easy, expiresIn: 1 }]).action).toEqual({
    kind: "solve",
    message: { ...easy, expiresIn: 1 },
  });
});

test("from level 40 buys a potion when no multi-level upgrade is affordable", () => {
  expect(decideOn({ level: 40, gold: 200 }, [gamble])).toEqual({
    rule: "when(levelAtLeast(40) and realJobWaiting and not (shoppedSinceLastAttempt or safeJobExpiresNow)).buy(healingPotion)",
    action: { kind: "buy", item: potion },
  });
});

test("keeps upgrading instead of attempting a hopeless job", () => {
  const shopped = memoryAfter((memory) => memory.bought(clawSharpening, true));
  expect(decideOn({ gold: 150 }, [hopeless], shopped)).toEqual({
    rule: "when(nothingAttemptable or safestJobIsHopeless).buy(cheapestUpgrade)",
    action: { kind: "buy", item: clawSharpening },
  });
});

test("waits when nothing is attemptable and no upgrade is affordable", () => {
  expect(decideOn({}, unattemptable)).toEqual({
    rule: "when(nothingAttemptable).wait()",
    action: { kind: "wait" },
  });
  expect(decideOn().action).toEqual({ kind: "wait" });
});

test("checks reputation once before a steal that outlasts the check", () => {
  expect(decideOn({}, [longSteal], attemptedOnce())).toEqual({
    rule: "when(aboutToSteal and safestJobOutlastsACheck and reputationMayHaveChanged).checkReputation()",
    action: { kind: "checkReputation" },
  });
  expect(decideOn({}, [longSteal], checkedAfterAttempt()).action.kind).toBe("solve");
  expect(decideOn({}, [longSteal]).action.kind).toBe("solve");
  expect(decideOn({}, [{ ...longSteal, expiresIn: 1 }], attemptedOnce()).action.kind).toBe("solve");
});

test("otherwise solves the safest job", () => {
  expect(decideOn({}, [hopeless, gamble])).toEqual({
    rule: "always.solve(safestJob)",
    action: { kind: "solve", message: gamble },
  });
});
