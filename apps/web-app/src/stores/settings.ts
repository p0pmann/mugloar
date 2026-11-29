import { z } from "zod";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { AdSort } from "../game/insights";

export const Hint = z.enum([
  "chance",
  "value",
  "adTypes",
  "botSuggestion",
  "reputationEstimate",
  "itemEffects",
]);
export type Hint = z.infer<typeof Hint>;

export const AUTOPLAY_DELAY_MS = 120;

export const Settings = z.object({
  hints: z.record(Hint, z.boolean()),
  sort: AdSort,
});

export type Settings = z.infer<typeof Settings>;

const PersistedSettings = Settings.extend({ hints: z.partialRecord(Hint, z.boolean()) }).partial();

export const DEFAULT_SETTINGS: Settings = {
  hints: {
    chance: false,
    value: false,
    adTypes: false,
    botSuggestion: false,
    reputationEstimate: false,
    itemEffects: false,
  },
  sort: "value",
};

interface SettingsActions {
  setHint: (hint: Hint, enabled: boolean) => void;
  setSort: (sort: AdSort) => void;
}

export const parsePersistedSettings = (persisted: unknown): Settings => {
  const parsed = PersistedSettings.safeParse(persisted);
  if (!parsed.success) return DEFAULT_SETTINGS;
  return {
    ...DEFAULT_SETTINGS,
    ...parsed.data,
    hints: { ...DEFAULT_SETTINGS.hints, ...parsed.data.hints },
  };
};

export const useSettingsStore = create<Settings & SettingsActions>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      setHint: (hint, enabled) => set((state) => ({ hints: { ...state.hints, [hint]: enabled } })),
      setSort: (sort) => set({ sort }),
    }),
    {
      name: "mugloar-settings",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ hints, sort }) => ({ hints, sort }),
      merge: (persisted, current) => ({ ...current, ...parsePersistedSettings(persisted) }),
    },
  ),
);

export const useHint = (hint: Hint) => useSettingsStore((state) => state.hints[hint]);
