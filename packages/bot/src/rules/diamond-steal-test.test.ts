import { describe, expect, test } from "vitest";
import { testMessage } from "@mugloar/game/test-fixtures";
import {
  attemptedOnce,
  checkedAfterAttempt,
  diamond,
  easy,
  hopeless,
  memoryAfter,
  testSituation,
} from "../test-fixtures";
import {
  checkReputationBeforeDiamondSteal,
  solveSafestWithoutHurtingReputation,
  stealDiamondAtNeutralReputation,
} from "./diamond-steal-test";

const stealAndShare = testMessage({
  adId: "share",
  probability: "Sure thing",
  message: "Steal pot delivery to Shinobu Giffard and share some of the profits with the people.",
});

describe("checkReputationBeforeDiamondSteal", () => {
  test("checks reputation when a diamond steal is waiting and reputation may have moved", () => {
    expect(
      checkReputationBeforeDiamondSteal(testSituation({}, [diamond], attemptedOnce())),
    ).toEqual({ kind: "checkReputation" });
  });

  test("trusts a fresh check or the neutral start", () => {
    expect(
      checkReputationBeforeDiamondSteal(testSituation({}, [diamond], checkedAfterAttempt())),
    ).toBeUndefined();
    expect(checkReputationBeforeDiamondSteal(testSituation({}, [diamond]))).toBeUndefined();
  });
});

describe("stealDiamondAtNeutralReputation", () => {
  test("attempts the diamond steal while no reputation is negative", () => {
    expect(stealDiamondAtNeutralReputation(testSituation({}, [easy, diamond]))).toEqual({
      kind: "solve",
      message: diamond,
    });
  });

  test("skips it with negative reputation", () => {
    const badState = memoryAfter((memory) =>
      memory.checkedReputation({ people: 1, state: -2, underworld: 0 }),
    );
    expect(stealDiamondAtNeutralReputation(testSituation({}, [diamond], badState))).toBeUndefined();
  });

  test("attempts only one diamond steal", () => {
    const triedOnce = memoryAfter((memory) => memory.solved(diamond, false));
    expect(
      stealDiamondAtNeutralReputation(testSituation({}, [diamond], triedOnce)),
    ).toBeUndefined();
  });
});

describe("solveSafestWithoutHurtingReputation", () => {
  test("prefers a job that does not lower reputation over a safer one that does", () => {
    const gamble = testMessage({ adId: "gamble", probability: "Gamble" });
    expect(solveSafestWithoutHurtingReputation(testSituation({}, [stealAndShare, gamble]))).toEqual(
      {
        kind: "solve",
        message: gamble,
      },
    );
  });

  test("leaves hopeless jobs to the other rules", () => {
    expect(
      solveSafestWithoutHurtingReputation(testSituation({}, [stealAndShare, hopeless])),
    ).toBeUndefined();
  });
});
