import { expect, test } from "vitest";
import {
  clawHoning,
  clawSharpening,
  easy,
  easyExpiring,
  hopeless,
  memoryAfter,
  potion,
  testSituation,
} from "../test-fixtures";
import { upgradeOnceBeforeAttempt } from "./upgrade-once-before-attempt";

test("buys the most levels per turn while a worthwhile task waits", () => {
  expect(upgradeOnceBeforeAttempt(testSituation({ gold: 350 }, [easy]))).toEqual({
    kind: "buy",
    item: clawHoning,
  });
});

test("buys the cheapest upgrade when only hopeless tasks wait", () => {
  expect(upgradeOnceBeforeAttempt(testSituation({ gold: 350 }, [hopeless]))).toEqual({
    kind: "buy",
    item: clawSharpening,
  });
});

test("does not let a simple task expire for an upgrade", () => {
  expect(upgradeOnceBeforeAttempt(testSituation({ gold: 350 }, [easyExpiring]))).toBeUndefined();
});

test("buys only once between attempts", () => {
  const shopped = memoryAfter((memory) => memory.bought(potion, true));
  expect(upgradeOnceBeforeAttempt(testSituation({ gold: 350 }, [easy], shopped))).toBeUndefined();
});
