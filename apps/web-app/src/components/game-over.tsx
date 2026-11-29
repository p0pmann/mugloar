import type { Game } from "@mugloar/game/api";
import { Button } from "@mugloar/ui/components/button";
import { Loader2 } from "lucide-react";
import { useStartGame } from "../queries/game";
import { SCORE_GOAL } from "./app-header";

export function GameOver({ game }: { game: Game }) {
  const startGame = useStartGame();
  const reached = game.score >= SCORE_GOAL;

  return (
    <section
      aria-labelledby="game-over-heading"
      className="border-border flex flex-col items-start gap-5 border-y py-10 sm:flex-row sm:items-center sm:gap-10"
    >
      <img src="/art/dragon.webp" alt="" className="w-48 opacity-70 sm:w-60" />
      <div className="flex flex-col gap-3">
        <h2 id="game-over-heading" className="text-2xl font-semibold text-balance">
          {reached ? "A legendary run." : "The dragon needs a rest."}
        </h2>
        <p className="text-muted-foreground">
          Final score <b className="numerals text-foreground">{game.score}</b> after{" "}
          <b className="numerals text-foreground">{game.turn}</b>{" "}
          {game.turn === 1 ? "turn" : "turns"}.{" "}
          {reached
            ? `That clears the ${SCORE_GOAL}\u2011point goal.`
            : `${SCORE_GOAL - game.score} points short of the ${SCORE_GOAL}\u2011point goal.`}
        </p>
        <Button
          className="self-start"
          disabled={startGame.isPending}
          onClick={() => startGame.mutate()}
        >
          {startGame.isPending ? <Loader2 className="animate-spin" /> : null}
          Play again
        </Button>
      </div>
    </section>
  );
}
