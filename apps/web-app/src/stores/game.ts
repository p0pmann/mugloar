import type { BotMemorySnapshot } from "@mugloar/bot/memory";
import { AdType } from "@mugloar/game/ad-type";
import { type Game, GameSchema, ReputationSchema } from "@mugloar/game/api";
import { z } from "zod";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { JournalEntry } from "../game/journal";

export const MeasuredReputation = ReputationSchema.extend({ turn: z.number() });
export type MeasuredReputation = z.infer<typeof MeasuredReputation>;

const AttemptStats = z.object({ attempts: z.number(), successes: z.number() });

export const MemorySnapshot: z.ZodType<BotMemorySnapshot> = z.object({
  attemptsByAdType: z.tuple([z.enum(Object.values(AdType)), AttemptStats]).array(),
  itemsBought: z.tuple([z.string(), z.number()]).array(),
  reputationChanges: z.object({
    lastChecked: ReputationSchema,
    attemptKindsSinceCheck: z.string().array(),
    changesByAttemptKind: z
      .tuple([z.string(), z.object({ attempts: z.number(), total: ReputationSchema })])
      .array(),
  }),
  estimatedReputation: ReputationSchema,
  consecutiveWaits: z.number(),
  longestWaitStreak: z.number(),
  shoppedSinceLastAttempt: z.boolean(),
  purchaseFailedSinceLastAttempt: z.boolean(),
});

const PersistedGame = z.object({
  game: GameSchema.nullable(),
  journal: JournalEntry.array(),
  reputation: MeasuredReputation.nullable(),
  memory: MemorySnapshot.nullable().catch(null),
});

type PersistedGame = z.infer<typeof PersistedGame>;

export const JOURNAL_LIMIT = 200;

const EMPTY: PersistedGame = { game: null, journal: [], reputation: null, memory: null };

interface GameActions {
  started: (game: Game) => void;
  played: (game: Game, entry: JournalEntry, memory: BotMemorySnapshot) => void;
  measuredReputation: (reputation: MeasuredReputation) => void;
  abandon: () => void;
}

export const parsePersistedGame = (persisted: unknown): PersistedGame => {
  const parsed = PersistedGame.safeParse(persisted);
  return parsed.success ? parsed.data : EMPTY;
};

export const useGameStore = create<PersistedGame & GameActions>()(
  persist(
    (set) => ({
      ...EMPTY,
      started: (game) => set({ ...EMPTY, game }),
      played: (game, entry, memory) =>
        set((state) => ({
          game,
          memory,
          journal: [entry, ...state.journal].slice(0, JOURNAL_LIMIT),
        })),
      measuredReputation: (reputation) => set({ reputation }),
      abandon: () => set(EMPTY),
    }),
    {
      name: "mugloar-game",
      version: 1,
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ game, journal, reputation, memory }) => ({
        game,
        journal,
        reputation,
        memory,
      }),
      merge: (persisted, current) => ({ ...current, ...parsePersistedGame(persisted) }),
    },
  ),
);

export const isOver = (game: Game) => game.lives <= 0;
