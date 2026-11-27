import { describe, expect, test } from "vitest";
import { AdType } from "@mugloar/game/ad-type";
import { adTypeOf } from "@mugloar/game/ad-type-mapper";
import { isDiamondSteal } from "@mugloar/game/ads";
import type { Reputation } from "@mugloar/game/api";
import {
  estimateReputationAfterSuccess,
  KNOWN_REPUTATION_CHANGE_ON_SUCCESS,
  STARTING_REPUTATION,
} from "@mugloar/game/reputation";
import { TestRun } from "./test-run";

const MAX_ATTEMPTS_PER_AD_TYPE = 3;

describe("reputation", () => {
  test("a new game starts with neutral reputation", async () => {
    const run = await TestRun.start();
    expect(await run.service.investigateReputation()).toEqual(STARTING_REPUTATION);
  });

  test("checking reputation does not change it", async () => {
    const run = await TestRun.start();
    const first = await run.service.investigateReputation();
    const second = await run.service.investigateReputation();
    expect(second).toEqual(first);
  });

  test.for(Object.values(AdType).filter((type) => type in KNOWN_REPUTATION_CHANGE_ON_SUCCESS))(
    "a successful %s job changes reputation as the bot remembers",
    async (knownAdType, { skip }) => {
      const run = await TestRun.start();
      for (let attempt = 1; attempt <= MAX_ATTEMPTS_PER_AD_TYPE; attempt++) {
        const ad = await run.playSafelyUntilAdAppears(
          (message) => adTypeOf(message) === knownAdType,
        );
        if (!ad) {
          skip(`no attemptable ${knownAdType} ad appeared`);
          return;
        }

        const { result, before, after } = await run.attemptMeasuringReputation(ad);
        if (!result.success) continue;

        expectReputationCloseTo(after, estimateReputationAfterSuccess(before, knownAdType));
        return;
      }
      skip(`${knownAdType} did not succeed in ${MAX_ATTEMPTS_PER_AD_TYPE} attempts`);
    },
  );

  test("a diamond steal is a trap and leaves reputation unchanged", async ({ skip }) => {
    const run = await TestRun.start();
    const ad = await run.playSafelyUntilAdAppears(isDiamondSteal);
    if (!ad) {
      skip("no diamond steal ad appeared");
      return;
    }

    const { result, before, after } = await run.attemptMeasuringReputation(ad);

    expect(result.success).toBe(false);
    expect(result.message).toContain("trap");
    expectReputationCloseTo(after, before);
  });
});

function expectReputationCloseTo(actual: Reputation, expected: Reputation): void {
  expect(actual.people).toBeCloseTo(expected.people);
  expect(actual.state).toBeCloseTo(expected.state);
  expect(actual.underworld).toBeCloseTo(expected.underworld);
}
