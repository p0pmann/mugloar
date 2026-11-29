import type { Reputation } from "@mugloar/game/api";
import { Button } from "@mugloar/ui/components/button";
import { DivergingBar } from "@mugloar/ui/components/diverging-bar";
import { Search } from "lucide-react";
import type { GameBoard } from "../hooks/use-game-board";
import { useTakeTurn, useTurnInProgress } from "../queries/game";
import { useBotIsPlaying } from "../stores/autoplay";
import { isOver, useGameStore } from "../stores/game";
import { useHint } from "../stores/settings";

const FACTIONS: { key: keyof Reputation; label: string }[] = [
  { key: "people", label: "People" },
  { key: "state", label: "State" },
  { key: "underworld", label: "Underworld" },
];

const BAR_LIMIT = 10;

const formatReputation = (value: number) => {
  const rounded = Math.round(value * 10) / 10;
  return rounded > 0 ? `+${rounded}` : rounded.toString();
};

export function ReputationPanel({ board }: { board: GameBoard }) {
  const measured = useGameStore((state) => state.reputation);
  const over = useGameStore((state) => state.game !== null && isOver(state.game));
  const showEstimate = useHint("reputationEstimate");
  const botPlaying = useBotIsPlaying();
  const turnInProgress = useTurnInProgress();
  const { mutate: takeTurn } = useTakeTurn();
  const estimate = board.memory.estimatedReputation;

  return (
    <section aria-labelledby="reputation-heading" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="reputation-heading" className="text-lg font-semibold">
          Reputation
        </h2>
        <p className="text-muted-foreground text-xs">
          {measured ? `Investigated on turn ${measured.turn}` : "Not investigated yet"}
        </p>
      </div>
      <table className="w-full text-sm">
        <thead className="sr-only">
          <tr>
            <th>Faction</th>
            <th>Investigated</th>
            {showEstimate ? <th>Bot's estimate</th> : null}
          </tr>
        </thead>
        <tbody>
          {FACTIONS.map(({ key, label }) => {
            const shown = showEstimate ? estimate[key] : (measured?.[key] ?? 0);
            return (
              <tr key={key} className="align-middle">
                <th scope="row" className="w-24 py-1.5 pr-3 text-left font-medium">
                  {label}
                </th>
                <td className="numerals w-12 py-1.5 text-right">
                  {measured ? formatReputation(measured[key]) : "—"}
                </td>
                {showEstimate ? (
                  <td className="numerals text-muted-foreground w-16 py-1.5 text-right text-xs">
                    ≈ {formatReputation(estimate[key])}
                  </td>
                ) : null}
                <td className="py-1.5 pl-4">
                  <DivergingBar value={shown} limit={BAR_LIMIT} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {showEstimate ? (
        <p className="text-muted-foreground text-xs">
          ≈ is the bot's running estimate from the jobs it has seen succeed.
        </p>
      ) : null}
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        disabled={over || botPlaying || turnInProgress}
        onClick={() => takeTurn({ action: { kind: "checkReputation" }, actor: "you" })}
      >
        <Search />
        Investigate · uses a turn
      </Button>
    </section>
  );
}
