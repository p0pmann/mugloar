import { expect, test } from "vitest";
import { testMessage } from "@mugloar/game/test-fixtures";
import { decide } from "../action";
import { testSituation } from "../test-fixtures";
import { DEFAULT_STRATEGY } from "./default";
import { RAISE_PEOPLE_REPUTATION_STRATEGY } from "./raise-people-reputation";

const advertise = testMessage({
  adId: "advertise",
  probability: "Quite likely",
  message:
    "Create an advertisement campaign for Lusine Leavitt to promote their water based business",
});
const defend = testMessage({
  adId: "defend",
  probability: "Sure thing",
  message: "Help defending mystery island in Ravendean from the intruders",
});

test("prefers a job raising people reputation over the safest job", () => {
  expect(decide(RAISE_PEOPLE_REPUTATION_STRATEGY, testSituation({}, [defend, advertise]))).toEqual({
    rule: "always.solve(jobRaisingPeopleReputation)",
    action: { kind: "solve", message: advertise },
  });
  expect(decide(DEFAULT_STRATEGY, testSituation({}, [defend, advertise])).action).toEqual({
    kind: "solve",
    message: defend,
  });
});

test("solves the safest job when nothing raises people reputation", () => {
  expect(decide(RAISE_PEOPLE_REPUTATION_STRATEGY, testSituation({}, [defend]))).toEqual({
    rule: "always.solve(mostValuableJob)",
    action: { kind: "solve", message: defend },
  });
});
