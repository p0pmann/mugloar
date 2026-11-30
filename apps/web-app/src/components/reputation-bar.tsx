import type { Reputation } from "@mugloar/game/api";
import { DivergingBar } from "@mugloar/ui/components/diverging-bar";
import { SealButton } from "@mugloar/ui/components/seal-button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@mugloar/ui/components/sheet";
import { useMediaQuery } from "@mugloar/ui/hooks/use-media-query";
import { cn } from "@mugloar/ui/lib/utils";
import { ChevronRight, Search } from "lucide-react";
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
const INVESTIGATE_LABEL = "Investigate reputation · uses a turn";
const ESTIMATE_NOTE = "≈ is the bot's running estimate from the jobs it has seen succeed.";

const formatReputation = (value: number) => {
  const rounded = Math.round(value * 10) / 10;
  return rounded > 0 ? `+${rounded}` : rounded.toString();
};

const tone = (value: number) =>
  value > 0 ? "text-verdigris" : value < 0 ? "text-vermilion" : undefined;

function useReputation(board: GameBoard) {
  const measured = useGameStore((state) => state.reputation);
  const over = useGameStore((state) => state.game !== null && isOver(state.game));
  const showEstimate = useHint("reputationEstimate");
  const showSuggestion = useHint("botSuggestion");
  const botPlaying = useBotIsPlaying();
  const turnInProgress = useTurnInProgress();
  const { mutate: takeTurn } = useTakeTurn();
  const estimate = board.memory.estimatedReputation;

  return {
    measured,
    estimate,
    showEstimate,
    status: measured ? `Investigated on turn ${measured.turn}` : "Not investigated yet",
    suggested: (showSuggestion || botPlaying) && board.suggestion?.kind === "checkReputation",
    canInvestigate: !over && !botPlaying && !turnInProgress,
    investigate: () => takeTurn({ action: { kind: "checkReputation" }, actor: "you" }),
    barValue: (key: keyof Reputation) => (showEstimate ? estimate[key] : (measured?.[key] ?? 0)),
  };
}

type ReputationState = ReturnType<typeof useReputation>;

/** Inline on tablets and desktops; a summary row that opens a sheet on phones. */
export function ReputationBar({ board, className }: { board: GameBoard; className?: string }) {
  const reputation = useReputation(board);
  const roomy = useMediaQuery("(min-width: 640px)");
  return roomy ? (
    <InlineReputation reputation={reputation} className={className} />
  ) : (
    <ReputationSheet reputation={reputation} className={className} />
  );
}

function InvestigateButton({
  reputation,
  label,
  className,
  children,
}: {
  reputation: ReputationState;
  /** A fuller accessible name; it must start with the visible text so voice control can target it. */
  label?: string;
  className?: string;
  children: string;
}) {
  return (
    <SealButton
      seal={<Search className="size-3.5 text-white" />}
      highlighted={reputation.suggested}
      disabled={!reputation.canInvestigate}
      onClick={reputation.investigate}
      aria-label={label}
      title={label}
      className={className}
    >
      {children}
    </SealButton>
  );
}

function InlineReputation({
  reputation,
  className,
}: {
  reputation: ReputationState;
  className?: string;
}) {
  const { measured, estimate, showEstimate } = reputation;
  return (
    <section
      aria-labelledby="reputation-heading"
      className={cn("flex min-w-0 items-center gap-5", className)}
    >
      <h2 id="reputation-heading" className="sr-only">
        Reputation
      </h2>
      <div className="grid auto-cols-[6.75rem] grid-flow-col gap-x-4">
        {FACTIONS.map(({ key, label }) => (
          <div key={key} role="group" aria-label={label} className="min-w-0">
            <p className="text-muted-foreground truncate text-xs">{label}</p>
            <p className="numerals flex items-baseline gap-1.5 leading-tight whitespace-nowrap">
              <span className="font-mono text-[0.95rem] font-semibold">
                {measured ? formatReputation(measured[key]) : "—"}
              </span>
              {showEstimate ? (
                <span className="text-muted-foreground font-mono text-xs" title={ESTIMATE_NOTE}>
                  <span className="sr-only">bot's estimate </span>≈{formatReputation(estimate[key])}
                </span>
              ) : null}
            </p>
            <DivergingBar value={reputation.barValue(key)} limit={BAR_LIMIT} className="mt-1 h-1" />
          </div>
        ))}
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-3">
        <p className="text-muted-foreground text-xs">{reputation.status}</p>
        <InvestigateButton reputation={reputation} label={INVESTIGATE_LABEL} className="py-0.5">
          Investigate
        </InvestigateButton>
      </div>
    </section>
  );
}

function ReputationSheet({
  reputation,
  className,
}: {
  reputation: ReputationState;
  className?: string;
}) {
  const { measured, estimate, showEstimate } = reputation;
  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          data-suggested={reputation.suggested || undefined}
          className={cn(
            "border-border bg-card flex w-full items-center gap-3 rounded-lg border py-2 pr-2.5 pl-3.5 text-left outline-none",
            "focus-visible:ring-ring/50 transition-colors focus-visible:ring-[3px] active:bg-muted",
            reputation.suggested && "border-vermilion/40 bg-vermilion/[0.045]",
            className,
          )}
        >
          <span className="sr-only">Reputation: </span>
          <span className="grid min-w-0 flex-1 grid-cols-3 gap-x-3">
            {FACTIONS.map(({ key, label }) => {
              const estimated = !measured && showEstimate;
              const value = estimated ? estimate[key] : measured?.[key];
              return (
                <span key={key} className="min-w-0">
                  <span className="text-muted-foreground block truncate text-xs">{label}</span>
                  <span
                    className={cn(
                      "numerals block truncate font-mono text-[0.95rem] leading-snug font-semibold",
                      value === undefined ? "text-muted-foreground" : tone(value),
                    )}
                  >
                    {value === undefined
                      ? "—"
                      : `${estimated ? "≈" : ""}${formatReputation(value)}`}
                  </span>
                </span>
              );
            })}
          </span>
          <ChevronRight className="text-muted-foreground size-5 shrink-0" aria-hidden="true" />
        </button>
      </SheetTrigger>
      <SheetContent
        side="bottom"
        className="gap-0 rounded-t-xl pb-[max(1.25rem,env(safe-area-inset-bottom))]"
      >
        <SheetHeader className="px-5 pt-5 pb-3">
          <SheetTitle className="text-lg">Reputation</SheetTitle>
          <SheetDescription>{reputation.status}</SheetDescription>
        </SheetHeader>
        <div className="divide-border border-border mx-5 divide-y border-y">
          {FACTIONS.map(({ key, label }) => (
            <div
              key={key}
              role="group"
              aria-label={label}
              className="grid grid-cols-[5.5rem_auto_minmax(0,1fr)] items-center gap-x-4 py-3"
            >
              <span className="font-medium">{label}</span>
              <span className="numerals flex items-baseline gap-2 font-mono whitespace-nowrap">
                <span className="w-[4.5ch] text-right text-base font-semibold">
                  {measured ? formatReputation(measured[key]) : "—"}
                </span>
                {showEstimate ? (
                  <span className="text-muted-foreground w-[5.5ch] text-sm">
                    <span className="sr-only">bot's estimate </span>≈
                    {formatReputation(estimate[key])}
                  </span>
                ) : null}
              </span>
              <DivergingBar value={reputation.barValue(key)} limit={BAR_LIMIT} />
            </div>
          ))}
        </div>
        {showEstimate ? (
          <p className="text-muted-foreground px-5 pt-3 text-xs">{ESTIMATE_NOTE}</p>
        ) : null}
        <div className="px-5 pt-5">
          <InvestigateButton
            reputation={reputation}
            className="w-full justify-center gap-2.5 py-1.5 text-base"
          >
            Investigate · uses a turn
          </InvestigateButton>
        </div>
      </SheetContent>
    </Sheet>
  );
}
