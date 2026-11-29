import { z } from "zod";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const PersistedAutoplay = z.object({ enabled: z.boolean(), paused: z.boolean() });
type PersistedAutoplay = z.infer<typeof PersistedAutoplay>;

const STOPPED: PersistedAutoplay = { enabled: false, paused: false };

interface AutoplayState extends PersistedAutoplay {
  pausedByError: boolean;
  throttledUntil: number;
  setEnabled: (enabled: boolean) => void;
  setPaused: (paused: boolean) => void;
  pauseAfterError: () => void;
  throttledFor: (milliseconds: number) => void;
}

export const parsePersistedAutoplay = (persisted: unknown): PersistedAutoplay => {
  const parsed = PersistedAutoplay.safeParse(persisted);
  return parsed.success ? parsed.data : STOPPED;
};

export const useAutoplayStore = create<AutoplayState>()(
  persist(
    (set) => ({
      ...STOPPED,
      pausedByError: false,
      throttledUntil: 0,
      setEnabled: (enabled) => set({ enabled, paused: false, pausedByError: false }),
      setPaused: (paused) => set({ paused, pausedByError: false }),
      pauseAfterError: () => set({ paused: true, pausedByError: true }),
      throttledFor: (milliseconds) => set({ throttledUntil: Date.now() + milliseconds }),
    }),
    {
      name: "mugloar-autoplay",
      version: 1,
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ enabled, paused, pausedByError }) => ({
        enabled,
        paused: paused && !pausedByError,
      }),
      merge: (persisted, current) => ({ ...current, ...parsePersistedAutoplay(persisted) }),
    },
  ),
);

export const useBotIsPlaying = () => useAutoplayStore((state) => state.enabled && !state.paused);
