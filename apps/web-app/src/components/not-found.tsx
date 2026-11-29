import { Button } from "@mugloar/ui/components/button";
import { Link } from "@tanstack/react-router";
import { House } from "lucide-react";

export function NotFound() {
  return (
    <main className="top-rule flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <img src="/art/zelda.webp" alt="" className="w-40 opacity-70" />
      <div className="flex max-w-md flex-col gap-2">
        <h1 className="text-2xl font-semibold text-balance">Page not found</h1>
        <p className="text-muted-foreground text-pretty">
          There is nothing at this address. Head back to the game.
        </p>
      </div>
      <Button asChild>
        <Link to="/">
          <House />
          Back to the game
        </Link>
      </Button>
    </main>
  );
}
