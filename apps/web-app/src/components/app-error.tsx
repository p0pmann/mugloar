import { Button } from "@mugloar/ui/components/button";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { RotateCw, Trash2 } from "lucide-react";
import { useGameStore } from "../stores/game";

const reload = () => window.location.reload();

const startFresh = () => {
  useGameStore.getState().abandon();
  reload();
};

export function AppError({ error }: ErrorComponentProps) {
  return (
    <main className="top-rule flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <img src="/art/zelda.webp" alt="" className="w-40 opacity-70" />
      <div className="flex max-w-md flex-col gap-2">
        <h1 className="text-2xl font-semibold text-balance">Something went wrong</h1>
        <p className="text-muted-foreground text-pretty">
          The page hit an error it could not recover from. Reloading usually fixes it; your game is
          kept.
        </p>
        <p className="text-muted-foreground font-mono text-xs break-words">
          {error instanceof Error ? error.message : String(error)}
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button onClick={reload}>
          <RotateCw />
          Reload
        </Button>
        <Button variant="outline" onClick={startFresh}>
          <Trash2 />
          Start fresh
        </Button>
      </div>
    </main>
  );
}
