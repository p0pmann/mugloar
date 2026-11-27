import { expect, test } from "vitest";
import { testMessage } from "@mugloar/game/test-fixtures";
import { decide } from "../action";
import { potion, testSituation } from "../test-fixtures";
import { DEFAULT_STRATEGY } from "./default";

test("drinks a potion before upgrading at one life", () => {
  const easy = testMessage({ probability: "Piece of cake", expiresIn: 5 });
  expect(decide(DEFAULT_STRATEGY, testSituation({ lives: 1, gold: 400 }, [easy]))).toEqual({
    rule: "buyPotionAtOneLife",
    action: { kind: "buy", item: potion },
  });
});
