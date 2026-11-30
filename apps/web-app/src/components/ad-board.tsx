import type { Message } from "@mugloar/game/api";
import { Alert, AlertDescription, AlertTitle } from "@mugloar/ui/components/alert";
import { Button } from "@mugloar/ui/components/button";
import { CompactNumber } from "@mugloar/ui/components/compact-number";
import { Manicule } from "@mugloar/ui/components/manicule";
import { SwordIcon } from "@mugloar/ui/components/rpg-icons";
import { SealButton } from "@mugloar/ui/components/seal-button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@mugloar/ui/components/select";
import { Skeleton } from "@mugloar/ui/components/skeleton";
import { Versal, type VersalTone } from "@mugloar/ui/components/versal";
import { cn } from "@mugloar/ui/lib/utils";
import type { ReactNode } from "react";
import { match } from "ts-pattern";
import {
  AdFamily,
  type AdInsight,
  AdSort,
  boardInsights,
  formatChance,
  formatValue,
  typeLabel,
} from "../game/insights";
import type { GameBoard } from "../hooks/use-game-board";
import { useTakeTurn, useTurnInProgress } from "../queries/game";
import { useBotIsPlaying } from "../stores/autoplay";
import { useHint, useSettingsStore } from "../stores/settings";

const familyTone = (family: AdFamily): VersalTone =>
  match(family)
    .returnType<VersalTone>()
    .with(AdFamily.Crime, () => "vermilion")
    .with(AdFamily.Protection, () => "ink")
    .with(AdFamily.Crown, () => "lapis")
    .with(AdFamily.Trade, () => "ink")
    .with(AdFamily.Unknown, () => "ink")
    .exhaustive();

const SORT_LABELS: Record<AdSort, string> = {
  value: "Best value",
  chance: "Safest first",
  reward: "Biggest reward",
  expiry: "Expiring soon",
};

const expiryLabel = (turns: number) => (turns <= 1 ? "last turn" : `${turns} turns`);

interface AdBoardProps {
  board: GameBoard;
}

export function AdBoard({ board }: AdBoardProps) {
  const sort = useSettingsStore((state) => state.sort);
  const setSort = useSettingsStore((state) => state.setSort);
  const showValue = useHint("value");
  const effectiveSort = !showValue && sort === "value" ? "reward" : sort;
  const { messages } = board;

  return (
    <section aria-labelledby="board-heading" className="flex flex-col">
      <div className="flex items-end justify-between gap-4 pb-2">
        <h2 id="board-heading" className="text-lg font-semibold">
          <span className="max-lg:sr-only">Board</span>
          {messages.data ? (
            <span className="text-muted-foreground text-sm font-normal lg:ml-2">
              {messages.data.length} ads
            </span>
          ) : null}
        </h2>
        <Select value={effectiveSort} onValueChange={(value) => setSort(AdSort.parse(value))}>
          <SelectTrigger size="sm" aria-label="Sort ads" className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            {AdSort.options
              .filter((option) => showValue || option !== "value")
              .map((option) => (
                <SelectItem key={option} value={option}>
                  {SORT_LABELS[option]}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
      </div>
      {match(messages)
        .with({ status: "pending" }, () => <BoardSkeleton />)
        .with({ status: "error" }, ({ refetch }) => (
          <Alert variant="destructive">
            <AlertTitle>The board could not be read</AlertTitle>
            <AlertDescription className="flex flex-wrap items-center gap-3">
              The game server did not answer.
              <Button size="sm" variant="outline" onClick={() => void refetch()}>
                Try again
              </Button>
            </AlertDescription>
          </Alert>
        ))
        .with({ status: "success" }, ({ data }) => (
          <AdList messages={data} sort={effectiveSort} board={board} />
        ))
        .exhaustive()}
    </section>
  );
}

function AdList({
  messages,
  sort,
  board,
}: {
  messages: Message[];
  sort: AdSort;
  board: GameBoard;
}) {
  const showSuggestion = useHint("botSuggestion");
  const botPlaying = useBotIsPlaying();
  const suggested = board.suggestion;
  const suggestedAdId =
    (showSuggestion || botPlaying) && suggested?.kind === "solve"
      ? suggested.message.adId
      : undefined;

  if (messages.length === 0) {
    return (
      <div className="border-border text-muted-foreground flex flex-col items-center gap-3 border-y py-12 text-center">
        <img src="/art/zelda.webp" alt="" className="w-40 opacity-70" />
        <p>The board is empty. New ads arrive as turns pass.</p>
      </div>
    );
  }

  return (
    <ul className="border-border divide-border @container divide-y border-y" aria-label="Ads">
      {boardInsights(messages, sort).map((insight) => (
        <AdRow
          key={insight.message.adId}
          insight={insight}
          suggested={insight.message.adId === suggestedAdId}
        />
      ))}
    </ul>
  );
}

function AdRow({ insight, suggested }: { insight: AdInsight; suggested: boolean }) {
  const showChance = useHint("chance");
  const showValue = useHint("value");
  const showTypes = useHint("adTypes");
  const botPlaying = useBotIsPlaying();
  const turnInProgress = useTurnInProgress();
  const { mutate: takeTurn } = useTakeTurn();
  const { message } = insight;
  const urgent = message.expiresIn <= 1;

  const solve = () => takeTurn({ action: { kind: "solve", message }, actor: "you" });

  return (
    <li
      data-suggested={suggested || undefined}
      className={cn(
        "relative grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5 py-3.5 transition-colors @min-[44rem]:grid-cols-[2.25rem_minmax(0,1fr)_auto_auto] @min-[44rem]:gap-x-4 @min-[44rem]:gap-y-0 @min-[44rem]:py-1.5",
        suggested && "bg-vermilion/[0.045]",
      )}
    >
      {suggested ? (
        <Manicule
          aria-label="The bot's choice"
          role="img"
          aria-hidden={false}
          className="text-vermilion absolute top-1/2 -left-14 hidden h-5 -translate-y-1/2 xl:block"
        />
      ) : null}
      <span className="row-span-2 flex flex-col items-center gap-2.5 self-start justify-self-center pt-0.5 pl-1 @min-[44rem]:row-span-1 @min-[44rem]:self-center @min-[44rem]:pt-0">
        <Versal
          tone={showTypes ? familyTone(insight.family) : "ink"}
          className="@min-[44rem]:text-[2.1rem]"
        >
          {insight.initial}
        </Versal>
        {suggested ? <Manicule className="text-vermilion h-2.5 xl:hidden" /> : null}
      </span>
      <div className="col-span-2 flex min-h-[4.1rem] min-w-0 flex-col @min-[44rem]:col-span-1 @min-[44rem]:min-h-[3.6rem] @min-[44rem]:justify-center">
        {suggested ? <span className="sr-only">Bot's choice. </span> : null}
        <p
          title={message.message}
          className="line-clamp-3 text-[0.95rem] leading-snug font-medium text-pretty @min-[44rem]:line-clamp-2 @min-[44rem]:text-[0.9rem] @min-[44rem]:leading-tight"
        >
          {message.message}
        </p>
        <p className="text-muted-foreground mt-1 text-[0.8rem] @min-[44rem]:mt-0.5 @min-[44rem]:truncate [&>span:not(:last-child)]:after:mx-1.5 [&>span:not(:last-child)]:after:content-['·']">
          {showTypes ? (
            <span className={cn(insight.family === AdFamily.Crime && "text-vermilion font-medium")}>
              {typeLabel(insight.type)}
            </span>
          ) : null}
          <span className={cn(showTypes && oddsTone(insight))}>{message.probability}</span>
          <span className={cn(urgent && "text-vermilion font-medium")}>
            {expiryLabel(message.expiresIn)}
          </span>
        </p>
      </div>
      <dl className="numerals grid grid-flow-col justify-start gap-x-4 max-[359px]:gap-x-2 @min-[44rem]:justify-end @min-[44rem]:text-right">
        {showChance ? <Figure label="chance" value={formatChance(insight.chance)} /> : null}
        <Figure label="reward" value={<CompactNumber value={message.reward} />} />
        {showValue ? (
          <Figure
            label="value"
            value={<CompactNumber value={insight.expectedValue} formatSmall={formatValue} />}
          />
        ) : null}
      </dl>
      <SealButton
        seal={<SwordIcon className="size-3.5" />}
        highlighted={suggested}
        disabled={botPlaying || turnInProgress}
        onClick={solve}
        aria-label={`Solve: ${message.message}`}
      >
        Solve
      </SealButton>
    </li>
  );
}

function Figure({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="min-w-[4.5ch] font-mono @min-[44rem]:w-[6.5ch]">
      <dd className="text-[0.95rem] leading-tight font-semibold tabular-nums max-[359px]:text-[0.8rem]">
        {value}
      </dd>
      <dt className="text-muted-foreground font-sans text-[0.7rem]">{label}</dt>
    </div>
  );
}

const oddsTone = ({ risks }: AdInsight) =>
  risks.includes("sure")
    ? "text-verdigris font-medium"
    : risks.includes("hopeless")
      ? "text-vermilion font-medium"
      : undefined;

function BoardSkeleton() {
  return (
    <div className="divide-border border-border divide-y border-y" aria-label="Loading ads">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="flex items-center gap-4 py-5">
          <Skeleton className="size-8" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/3" />
          </div>
          <Skeleton className="h-8 w-16" />
        </div>
      ))}
    </div>
  );
}
