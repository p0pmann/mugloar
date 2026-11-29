import type { Game } from "@mugloar/game/api";
import { useEffect } from "react";
import type { Action } from "@mugloar/bot/action";
import { useTakeTurn, useTurnInProgress } from "../queries/game";
import { useBotIsPlaying } from "../stores/autoplay";
import { isOver } from "../stores/game";
import { AUTOPLAY_DELAY_MS } from "../stores/settings";

interface AutoplayInput {
  game: Game;
  suggestion: Action | undefined;
  ready: boolean;
}

export function useAutoplay({ game, suggestion, ready }: AutoplayInput) {
  const playing = useBotIsPlaying();
  const turnInProgress = useTurnInProgress();
  const { mutate: takeTurn } = useTakeTurn();

  useEffect(() => {
    if (!playing || !ready || !suggestion || turnInProgress || isOver(game)) return undefined;
    const timer = setTimeout(
      () => takeTurn({ action: suggestion, actor: "bot" }),
      AUTOPLAY_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [playing, ready, suggestion, turnInProgress, game, takeTurn]);
}
