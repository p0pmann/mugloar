import { Button } from "@mugloar/ui/components/button";
import { Manicule } from "@mugloar/ui/components/manicule";
import { cn } from "@mugloar/ui/lib/utils";
import { Bot, Hand, Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { match, P } from "ts-pattern";
import type { Action } from "@mugloar/bot/action";
import { useTurnInProgress } from "../queries/game";
import { useAutoplayStore } from "../stores/autoplay";
import { useHint } from "../stores/settings";

type BotState = "thinking" | "acting" | "paused" | "throttled";

const useSecondsUntil = (timestamp: number) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (timestamp <= now) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [timestamp, now]);
  return Math.max(0, Math.ceil((timestamp - now) / 1000));
};

export function BotGloss({ suggestion }: { suggestion: Action | undefined }) {
  const showSuggestion = useHint("botSuggestion");
  const enabled = useAutoplayStore((state) => state.enabled);

  if (enabled) return <AutoplayControls />;
  if (!showSuggestion) return null;

  return (
    <p
      className="flex min-h-6 min-w-0 items-center gap-3 text-[0.95rem] max-[359px]:gap-2.5 max-[359px]:text-sm lg:min-h-[2lh] lg:leading-snug"
      aria-live="polite"
    >
      {suggestion ? (
        <>
          <Manicule className="text-vermilion h-4 shrink-0" />
          <span className="min-w-0 truncate font-medium lg:line-clamp-2 lg:whitespace-normal">
            The bot would <Verb action={suggestion} />
          </span>
        </>
      ) : null}
    </p>
  );
}

function Verb({ action }: { action: Action }) {
  if (action.kind !== "solve") return verbFor(action);
  return (
    <>
      {/* The full title only where the line has room for it; the job is marked on the board. */}
      <span className="sm:max-lg:hidden xl:hidden">take the marked job</span>
      <span className="max-sm:hidden lg:max-xl:hidden">{verbFor(action)}</span>
    </>
  );
}

const verbFor = (action: Action) =>
  match(action)
    .with({ kind: "solve" }, ({ message }) => `take “${message.message}”`)
    .with({ kind: "buy" }, ({ item }) => `buy ${item.name}`)
    .with({ kind: "checkReputation" }, () => "investigate its reputation")
    .with({ kind: "wait" }, () => "wait a turn")
    .exhaustive();

function AutoplayControls() {
  const paused = useAutoplayStore((state) => state.paused);
  const setPaused = useAutoplayStore((state) => state.setPaused);
  const setEnabled = useAutoplayStore((state) => state.setEnabled);
  const throttledUntil = useAutoplayStore((state) => state.throttledUntil);
  const acting = useTurnInProgress();
  const throttledFor = useSecondsUntil(throttledUntil);

  const state: BotState = paused
    ? "paused"
    : throttledFor > 0
      ? "throttled"
      : acting
        ? "acting"
        : "thinking";

  const status = match(state)
    .with("paused", () => "Bot paused")
    .with("throttled", () => `Rate limited · ${throttledFor}s`)
    .with(P.union("acting", "thinking"), () => "Bot is playing")
    .exhaustive();

  return (
    <div className="flex items-center gap-3">
      <p className="flex items-center gap-2 text-sm" role="status" aria-live="polite">
        <span
          aria-hidden="true"
          className={cn(
            "grid size-8 place-items-center rounded-full transition-colors",
            state === "paused"
              ? "bg-muted text-muted-foreground"
              : "bg-vermilion/10 text-vermilion",
          )}
        >
          <Bot className={cn("size-4.5", state === "acting" && "animate-pulse")} />
        </span>
        <span className={cn(state === "throttled" ? "text-muted-foreground" : "sr-only")}>
          {status}
        </span>
      </p>
      <div className="flex shrink-0 gap-2">
        <Button size="sm" variant="outline" onClick={() => setPaused(!paused)}>
          {paused ? <Play /> : <Pause />}
          {paused ? "Resume" : "Pause"}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setEnabled(false)}>
          <Hand />
          Take over
        </Button>
      </div>
    </div>
  );
}
