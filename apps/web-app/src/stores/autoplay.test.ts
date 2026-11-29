import { beforeEach, expect, test } from "vitest";
import { parsePersistedAutoplay, useAutoplayStore } from "./autoplay";

beforeEach(() => useAutoplayStore.getState().setEnabled(false));

test("remembers whether the bot is playing for the session", () => {
  useAutoplayStore.getState().setEnabled(true);
  useAutoplayStore.getState().setPaused(true);

  expect(JSON.parse(sessionStorage.getItem("mugloar-autoplay") ?? "{}").state).toEqual({
    enabled: true,
    paused: true,
  });
});

test("switching the bot on clears a previous pause", () => {
  useAutoplayStore.getState().setPaused(true);
  useAutoplayStore.getState().setEnabled(true);

  expect(useAutoplayStore.getState()).toMatchObject({ enabled: true, paused: false });
});

test("ignores corrupted saved state", () => {
  expect(parsePersistedAutoplay({ enabled: "yes" })).toEqual({ enabled: false, paused: false });
});

test("a pause caused by an error is not carried over to the next page load", () => {
  useAutoplayStore.getState().setEnabled(true);
  useAutoplayStore.getState().pauseAfterError();

  expect(useAutoplayStore.getState().paused).toBe(true);
  expect(JSON.parse(sessionStorage.getItem("mugloar-autoplay") ?? "{}").state).toEqual({
    enabled: true,
    paused: false,
  });
});
