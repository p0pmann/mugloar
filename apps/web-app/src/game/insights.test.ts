import { AdType } from "@mugloar/game/ad-type";
import { testMessage } from "@mugloar/game/test-fixtures";
import { describe, expect, test } from "vitest";
import {
  AdFamily,
  boardInsights,
  familyOf,
  formatChance,
  formatValue,
  insightOf,
  typeLabel,
} from "./insights";

const escort = testMessage({
  adId: "escort",
  message: "Escort Godiva Hunt to savannah",
  reward: 40,
  probability: "Walk in the park",
  expiresIn: 4,
});
const diamond = testMessage({
  adId: "diamond",
  message: "Steal super awesome diamond from the Prince",
  reward: 160,
  probability: "Playing with fire",
  expiresIn: 2,
});
const sureThing = testMessage({
  adId: "biography",
  message: "Help Ada to write their biographical novel about turnips",
  reward: 20,
  probability: "Sure thing",
  expiresIn: 6,
});

describe("insightOf", () => {
  test("derives type, chance and expected value", () => {
    expect(insightOf(escort)).toMatchObject({
      type: AdType.Escort,
      family: AdFamily.Protection,
      initial: "E",
      chance: 0.85,
      expectedValue: 34,
      risks: [],
    });
  });

  test("flags diamond heists and sure things", () => {
    expect(insightOf(diamond).risks).toEqual(["diamond"]);
    expect(insightOf(sureThing)).toMatchObject({ initial: "B", risks: ["sure"] });
  });

  test("flags hopeless jobs", () => {
    const hopeless = testMessage({ message: "Kill a dragon", probability: "Suicide mission" });
    expect(insightOf(hopeless)).toMatchObject({ family: AdFamily.Crime, risks: ["hopeless"] });
  });

  test("uses the first letter of unknown jobs", () => {
    expect(insightOf(testMessage({ message: "juggle turnips" })).initial).toBe("J");
  });
});

describe("boardInsights", () => {
  const board = [escort, diamond, sureThing];
  const order = (sort: Parameters<typeof boardInsights>[1]) =>
    boardInsights(board, sort).map(({ message }) => message.adId);

  test("sorts by expected value, chance, reward and expiry", () => {
    expect(order("value")).toEqual(["diamond", "escort", "biography"]);
    expect(order("chance")).toEqual(["biography", "escort", "diamond"]);
    expect(order("reward")).toEqual(["diamond", "escort", "biography"]);
    expect(order("expiry")).toEqual(["diamond", "escort", "biography"]);
  });
});

test("families group ad types by who they serve", () => {
  expect(familyOf(AdType.Kill)).toBe(AdFamily.Crime);
  expect(familyOf(AdType.Infiltrate)).toBe(AdFamily.Crown);
  expect(familyOf(AdType.Clean)).toBe(AdFamily.Trade);
  expect(familyOf(AdType.Unknown)).toBe(AdFamily.Unknown);
});

test("formats numbers for the board", () => {
  expect(formatChance(0.856)).toBe("86%");
  expect(formatValue(34.4)).toBe("34");
  expect(formatValue(8.64)).toBe("8.6");
  expect(formatValue(3)).toBe("3");
  expect(typeLabel(AdType.WriteBiography)).toBe("Write biography");
  expect(typeLabel(AdType.Unknown)).toBe("Odd job");
});
