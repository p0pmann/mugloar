import { potion } from "@mugloar/bot/test-fixtures";
import { testMessage } from "@mugloar/game/test-fixtures";
import { expect, test } from "vitest";
import { journalEntryFor } from "./journal";

const ad = testMessage({ message: "Escort Godiva Hunt" });

test("records solved and failed ads", () => {
  expect(
    journalEntryFor(
      { kind: "solve", message: ad },
      { success: true, message: "Well done" },
      4,
      "you",
    ),
  ).toEqual({
    id: "4-you-solve",
    turn: 4,
    actor: "you",
    outcome: "success",
    title: "Escort Godiva Hunt",
    detail: "Well done",
  });
  expect(
    journalEntryFor({ kind: "solve", message: ad }, { success: false, message: "Ouch" }, 5, "bot"),
  ).toMatchObject({ outcome: "failure", actor: "bot" });
});

test("records purchases", () => {
  expect(journalEntryFor({ kind: "buy", item: potion }, { success: true }, 2, "you")).toMatchObject(
    {
      title: "Bought Healing potion",
      detail: "Spent 50 gold",
    },
  );
  expect(
    journalEntryFor({ kind: "buy", item: potion }, { success: false }, 2, "you"),
  ).toMatchObject({
    outcome: "failure",
    title: "Could not buy Healing potion",
  });
});

test("records investigations with rounded reputation", () => {
  expect(
    journalEntryFor(
      { kind: "checkReputation" },
      { reputation: { people: 1.234, state: -2, underworld: 0 } },
      9,
      "bot",
    ),
  ).toMatchObject({
    outcome: "info",
    title: "Investigated reputation",
    detail: "People 1.2 · State -2 · Underworld 0",
  });
  expect(
    journalEntryFor(
      { kind: "wait" },
      { reputation: { people: 0, state: 0, underworld: 0 } },
      9,
      "bot",
    ).title,
  ).toBe("Waited a turn");
});
