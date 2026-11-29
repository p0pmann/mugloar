import { beforeEach, expect, test } from "vitest";
import { DEFAULT_SETTINGS, parsePersistedSettings, useSettingsStore } from "./settings";

beforeEach(() => useSettingsStore.setState(DEFAULT_SETTINGS));

test("toggles hints independently", () => {
  useSettingsStore.getState().setHint("value", true);

  expect(useSettingsStore.getState().hints).toEqual({ ...DEFAULT_SETTINGS.hints, value: true });
});

test("hints start switched off", () => {
  expect(Object.values(DEFAULT_SETTINGS.hints).every((enabled) => !enabled)).toBe(true);
});

test("remembers hint choices in local storage", () => {
  useSettingsStore.getState().setHint("chance", true);

  expect(JSON.parse(localStorage.getItem("mugloar-settings") ?? "{}").state).toMatchObject({
    hints: { chance: true },
  });
});

test("falls back to defaults for invalid persisted settings", () => {
  expect(parsePersistedSettings({ sort: "ludicrous" })).toEqual(DEFAULT_SETTINGS);
  expect(parsePersistedSettings(null)).toEqual(DEFAULT_SETTINGS);
});

test("fills in hints added after settings were saved", () => {
  expect(parsePersistedSettings({ hints: { chance: true }, sort: "chance" })).toEqual({
    ...DEFAULT_SETTINGS,
    sort: "chance",
    hints: { ...DEFAULT_SETTINGS.hints, chance: true },
  });
});
