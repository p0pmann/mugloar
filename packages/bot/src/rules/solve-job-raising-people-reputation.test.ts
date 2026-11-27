import { expect, test } from "vitest";
import { testMessage } from "@mugloar/game/test-fixtures";
import { testSituation } from "../test-fixtures";
import { solveJobRaisingPeopleReputation } from "./solve-job-raising-people-reputation";

const advertise = testMessage({
  adId: "advertise",
  probability: "Quite likely",
  reward: 20,
  message:
    "Create an advertisement campaign for Lusine Leavitt to promote their water based business",
});
const sell = testMessage({
  adId: "sell",
  probability: "Sure thing",
  reward: 90,
  message: "Help Terttu Savidge to sell an unordinary water on the local market",
});
const defend = testMessage({
  adId: "defend",
  probability: "Sure thing",
  message: "Help defending mystery island in Ravendean from the intruders",
});

test("prefers the job with the biggest expected people reputation gain", () => {
  expect(solveJobRaisingPeopleReputation(testSituation({}, [sell, advertise, defend]))).toEqual({
    kind: "solve",
    message: advertise,
  });
});

test("leaves jobs that do not raise people reputation or are too risky to the other rules", () => {
  const riskyAdvertise = { ...advertise, adId: "risky", probability: "Gamble" };
  expect(
    solveJobRaisingPeopleReputation(testSituation({}, [defend, riskyAdvertise])),
  ).toBeUndefined();
});
