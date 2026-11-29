import type { Action } from "@mugloar/bot/action";
import { performAction } from "@mugloar/bot/perform";
import { ApiError, type Game, type ShopItem } from "@mugloar/game/api";
import { Shop } from "@mugloar/game/shop";
import { queryOptions, useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@mugloar/ui/components/sonner";
import { match, P } from "ts-pattern";
import { type Actor, journalEntryFor } from "../game/journal";
import { sessionFor, startSession } from "../game/session";
import { gameApi } from "../lib/api";
import { useAutoplayStore } from "../stores/autoplay";
import { useGameStore } from "../stores/game";

export const gameKeys = {
  all: ["game"] as const,
  messages: (gameId: string) => ["game", gameId, "messages"] as const,
  shop: (gameId: string) => ["game", gameId, "shop"] as const,
};

const TURN_MUTATION_KEY = ["turn"] as const;

const NETWORK_RETRIES = 6;
const retryNetworkErrors = (failureCount: number, error: unknown) =>
  failureCount < (error instanceof TypeError ? NETWORK_RETRIES : 1);

export const messagesQuery = (game: Game) =>
  queryOptions({
    queryKey: gameKeys.messages(game.gameId),
    queryFn: () => sessionFor(game).service.getMessages(),
    retry: retryNetworkErrors,
  });

const toShop = (items: ShopItem[]) => Shop.from(items);

export const shopQuery = (game: Game) =>
  queryOptions({
    queryKey: gameKeys.shop(game.gameId),
    queryFn: () => gameApi.getShopItems(game.gameId),
    staleTime: Number.POSITIVE_INFINITY,
    retry: retryNetworkErrors,
    select: toShop,
  });

export function useStartGame() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => gameApi.startGame(),
    onSuccess: (game) => {
      queryClient.removeQueries({ queryKey: gameKeys.all });
      useGameStore.getState().started(game);
      startSession(game);
    },
    onError: () => toast.error("Could not start a game. Check your connection and try again."),
  });
}

export interface Turn {
  action: Action;
  actor: Actor;
}

const describeError = (error: unknown) =>
  match(error)
    .with(
      P.instanceOf(ApiError).and({ status: 400 }),
      () => "That ad is no longer on the board. The board has been refreshed.",
    )
    .with(
      P.instanceOf(ApiError).and({ status: 429 }),
      () => "The game server is busy. Try again in a minute.",
    )
    .otherwise(() => "The game server did not answer. Try again.");

export function useTakeTurn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: TURN_MUTATION_KEY,
    mutationFn: async ({ action }: Turn) => {
      const game = useGameStore.getState().game;
      if (!game) throw new Error("No game in progress");
      const { service, memory } = sessionFor(game);
      const result = await performAction(service, memory, action);
      return { game: service.game, result, memory: memory.snapshot() };
    },
    onSuccess: async ({ game, result, memory }, { action, actor }) => {
      const store = useGameStore.getState();
      store.played(game, journalEntryFor(action, result, game.turn, actor), memory);
      if ("reputation" in result)
        store.measuredReputation({ ...result.reputation, turn: game.turn });
      if (actor === "you" && action.kind === "solve" && "success" in result) {
        const notify = result.success ? toast.success : toast.error;
        notify(result.message ?? (result.success ? "Done" : "Failed"));
      }
      await queryClient.invalidateQueries({ queryKey: gameKeys.messages(game.gameId) });
    },
    onError: async (error, { actor }) => {
      const connectionDropped = error instanceof TypeError;
      if (actor === "bot" && connectionDropped) {
        toast.warning("Connection hiccup. The bot will carry on.", { id: "bot-connection" });
      } else {
        useAutoplayStore.getState().pauseAfterError();
        toast.error(describeError(error));
      }
      const game = useGameStore.getState().game;
      if (game) await queryClient.invalidateQueries({ queryKey: gameKeys.messages(game.gameId) });
    },
  });
}

export const useTurnInProgress = () => useIsMutating({ mutationKey: TURN_MUTATION_KEY }) > 0;
