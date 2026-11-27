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
import { upgradeBeforeAttempt } from "./upgrade-before-attempt";

test("buys the most levels per turn while a worthwhile task waits", () => {
  expect(upgradeBeforeAttempt(testSituation({ gold: 350 }, [easy]))).toEqual({
    kind: "buy",
    item: clawHoning,
  });
});

test("buys the cheapest upgrade when only hopeless tasks wait", () => {
  expect(upgradeBeforeAttempt(testSituation({ gold: 350 }, [hopeless]))).toEqual({
    kind: "buy",
    item: clawSharpening,
  });
});

test("does not let a simple task expire for an upgrade", () => {
  expect(upgradeBeforeAttempt(testSituation({ gold: 350 }, [easyExpiring]))).toBeUndefined();
});

test("keeps buying multi-level upgrades before the attempt while gold lasts", () => {
  const shopped = memoryAfter((memory) => memory.bought(clawHoning, true));
  expect(upgradeBeforeAttempt(testSituation({ gold: 350 }, [easy], shopped))).toEqual({
    kind: "buy",
    item: clawHoning,
  });
});

test("buys a single-level upgrade only once between attempts", () => {
  const shopped = memoryAfter((memory) => memory.bought(potion, true));
  expect(upgradeBeforeAttempt(testSituation({ gold: 349 }, [easy], shopped))).toBeUndefined();
});
