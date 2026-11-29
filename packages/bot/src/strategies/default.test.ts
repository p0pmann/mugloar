import { expect, test } from "vitest";
import { decide } from "../action";
import { MAX_CONSECUTIVE_WAITS } from "../conditions";
import {
  attemptedOnce,
  clawHoning,
  clawSharpening,
  easy,
  gamble,
  hopeless,
  impossible,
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

test("until 1000 points, upgrades leave gold for three potions", () => {
  expect(decideOn({ gold: 350 }, [easy])).toEqual({
    rule: "when(securingPoints and not safeJobExpiresNow).buy(upgradeKeepingThreePotions)",
    action: { kind: "buy", item: clawSharpening },
  });
  expect(decideOn({ gold: 249 }, [easy]).action).toEqual({ kind: "solve", message: easy });
});

test("until 1000 points, waits for a sure thing while a lost life could not be replaced", () => {
  const sureThing = { ...easy, adId: "sure", probability: "Sure thing" };
  expect(decideOn({ lives: 2, gold: 49 }, [easy])).toEqual({
    rule: "when(securingPoints and atMostTwoLives and not available(healingPotion) and not sureThingWaiting and stillWorthWaitingForASureThing).wait()",
    action: { kind: "wait" },
  });
  expect(decideOn({ lives: 2, gold: 49 }, [easy, sureThing]).action).toEqual({
    kind: "solve",
    message: sureThing,
  });
  expect(decideOn({ lives: 2, gold: 50 }, [easy]).action).toEqual({ kind: "buy", item: potion });
  expect(decideOn({ lives: 3, gold: 0 }, [easy]).action).toEqual({ kind: "solve", message: easy });
});

test("stops waiting for a sure thing after eight turns in a row", () => {
  const waitedSevenTimes = memoryAfter((memory) => {
    for (let wait = 0; wait < 7; wait++) memory.waited(memory.estimatedReputation);
  });
  expect(decideOn({ lives: 2, gold: 49 }, [easy], waitedSevenTimes).action).toEqual({
    kind: "wait",
  });
  waitedSevenTimes.waited(waitedSevenTimes.estimatedReputation);
  expect(decideOn({ lives: 2, gold: 49 }, [easy], waitedSevenTimes).action).toEqual({
    kind: "solve",
    message: easy,
  });
});

test("from 1000 points, upgrades before solving unless a safe job expires now", () => {
  expect(decideOn({ gold: 350, score: 1000 }, [easy])).toEqual({
    rule: "when(not securingPoints and not safeJobExpiresNow).buy(upgradeWorthATurn)",
    action: { kind: "buy", item: clawHoning },
  });
  expect(decideOn({ gold: 350, score: 1000 }, [{ ...easy, expiresIn: 1 }]).action).toEqual({
    kind: "solve",
    message: { ...easy, expiresIn: 1 },
  });
});

test("from level 40 buys a potion when no 300-gold upgrade is affordable", () => {
  expect(decideOn({ level: 40, gold: 200 }, [gamble])).toEqual({
    rule: "when(tooStrongForCheapUpgrades and realJobWaiting and not (shoppedSinceLastAttempt or safeJobExpiresNow)).buy(healingPotion)",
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

test("takes the safest job while a lost life could not be replaced", () => {
  const wellPaidGamble = { ...gamble, reward: 300 };
  expect(decideOn({ lives: 2, gold: 49, score: 1000 }, [easy, wellPaidGamble])).toEqual({
    rule: "when(not available(healingPotion) and (securingPoints or atMostTwoLives)).solve(safestJob)",
    action: { kind: "solve", message: easy },
  });
  expect(decideOn({ lives: 2, gold: 50, score: 1000 }, [easy, wellPaidGamble]).action).toEqual({
    kind: "solve",
    message: wellPaidGamble,
  });
});

test("until 1000 points, heals back to three lives before upgrading", () => {
  expect(decideOn({ lives: 2, gold: 400 }, [easy])).toEqual({
    rule: "when(securingPoints and atMostTwoLives).buy(healingPotion)",
    action: { kind: "buy", item: potion },
  });
  expect(decideOn({ lives: 2, gold: 400, score: 1000 }, [easy]).action).toEqual({
    kind: "buy",
    item: clawHoning,
  });
});

test("until 1000 points, takes the safest job without potion gold even at full lives", () => {
  const wellPaidGamble = { ...gamble, reward: 300 };
  expect(decideOn({ lives: 3, gold: 49 }, [easy, wellPaidGamble]).action).toEqual({
    kind: "solve",
    message: easy,
  });
  expect(decideOn({ lives: 3, gold: 50 }, [easy, wellPaidGamble]).action).toEqual({
    kind: "solve",
    message: wellPaidGamble,
  });
});

test("otherwise solves the most valuable job, which need not be the safest", () => {
  const wellPaidGamble = { ...gamble, reward: 300 };
  expect(decideOn({ score: 1000 }, [easy, wellPaidGamble])).toEqual({
    rule: "always.solve(mostValuableJob)",
    action: { kind: "solve", message: wellPaidGamble },
  });
  expect(decideOn({ score: 1000 }, [easy, gamble]).action).toEqual({
    kind: "solve",
    message: easy,
  });
});
