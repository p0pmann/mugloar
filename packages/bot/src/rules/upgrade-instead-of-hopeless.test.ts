import { expect, test } from "vitest";
import { clawSharpening, gamble, hopeless, testSituation } from "../test-fixtures";
import { upgradeInsteadOfHopeless } from "./upgrade-instead-of-hopeless";

test("upgrades only when the safest task is hopeless", () => {
  expect(upgradeInsteadOfHopeless(testSituation({ gold: 150 }, [hopeless]))).toEqual({
    kind: "buy",
    item: clawSharpening,
  });
  expect(
    upgradeInsteadOfHopeless(testSituation({ gold: 150 }, [hopeless, gamble])),
  ).toBeUndefined();
});
