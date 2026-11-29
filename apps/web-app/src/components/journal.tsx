import { Button } from "@mugloar/ui/components/button";
import { Bot, Check, Info, User, X } from "lucide-react";
import { useState } from "react";
import type { JournalEntry } from "../game/journal";
import { useGameStore } from "../stores/game";

const PAGE = 12;

export function Journal() {
  const journal = useGameStore((state) => state.journal);
  const [visible, setVisible] = useState(PAGE);

  return (
    <section aria-labelledby="journal-heading" className="flex flex-col gap-2">
      <h2 id="journal-heading" className="text-lg font-semibold">
        Journal
      </h2>
      {journal.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          Each turn you or the bot play is written here.
        </p>
      ) : (
        <>
          <ol className="divide-border divide-y" aria-label="Turns played">
            {journal.slice(0, visible).map((entry) => (
              <JournalRow key={entry.id} entry={entry} />
            ))}
          </ol>
          {journal.length > visible ? (
            <Button
              variant="ghost"
              size="sm"
              className="self-start"
              onClick={() => setVisible(visible + PAGE)}
            >
              Show earlier turns
            </Button>
          ) : null}
        </>
      )}
    </section>
  );
}

const OUTCOME_ICONS = {
  success: <Check aria-label="Succeeded" className="text-verdigris mt-0.5 size-4" />,
  failure: <X aria-label="Failed" className="text-vermilion mt-0.5 size-4" />,
  info: <Info aria-label="Information" className="text-lapis mt-0.5 size-4" />,
} as const;

function JournalRow({ entry }: { entry: JournalEntry }) {
  return (
    <li className="grid grid-cols-[2.25rem_1rem_minmax(0,1fr)] gap-x-2 py-2.5 text-sm">
      <span className="numerals text-muted-foreground text-xs leading-5">T{entry.turn}</span>
      {OUTCOME_ICONS[entry.outcome]}
      <div className="min-w-0">
        <p className="line-clamp-2 leading-5 font-medium">{entry.title}</p>
        {entry.detail ? (
          <p className="text-muted-foreground line-clamp-2 text-xs">{entry.detail}</p>
        ) : null}
        <p className="text-muted-foreground mt-0.5 flex items-center gap-1 text-[0.7rem]">
          {entry.actor === "bot" ? (
            <Bot className="size-3" aria-hidden="true" />
          ) : (
            <User className="size-3" aria-hidden="true" />
          )}
          {entry.actor === "bot" ? "Bot" : "You"}
        </p>
      </div>
    </li>
  );
}
