import { type Action, decide, type Situation } from "@mugloar/bot/action";
import { DEFAULT_STRATEGY } from "@mugloar/bot/strategies";
import type { Game } from "@mugloar/game/api";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { sessionFor } from "../game/session";
import { messagesQuery, shopQuery } from "../queries/game";

const botMove = (situation: Situation): Action | undefined => {
  try {
    return decide(DEFAULT_STRATEGY, situation).action;
  } catch {
    return undefined;
  }
};

export function useGameBoard(game: Game) {
  const messages = useQuery(messagesQuery(game));
  const shop = useQuery(shopQuery(game));
  const { memory } = sessionFor(game);

  const suggestion = useMemo(
    () =>
      messages.data && shop.data
        ? botMove({ game, messages: messages.data, shop: shop.data, memory })
        : undefined,
    [game, messages.data, shop.data, memory],
  );

  const ready = messages.isSuccess && shop.isSuccess && !messages.isFetching;

  return { messages, shop, memory, suggestion, ready };
}

export type GameBoard = ReturnType<typeof useGameBoard>;
