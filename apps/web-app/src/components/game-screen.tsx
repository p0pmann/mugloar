import type { Game } from "@mugloar/game/api";
import type { ReactNode } from "react";
import { SmallCoinIcon, SwordIcon } from "@mugloar/ui/components/rpg-icons";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@mugloar/ui/components/tabs";
import { useMediaQuery } from "@mugloar/ui/hooks/use-media-query";
import { useAutoplay } from "../hooks/use-autoplay";
import { type GameBoard, useGameBoard } from "../hooks/use-game-board";
import { isOver } from "../stores/game";
import { AdBoard } from "./ad-board";
import { BotGloss } from "./bot-gloss";
import { GameOver } from "./game-over";
import { ReputationBar } from "./reputation-bar";
import { ShopPanel } from "./shop-panel";

export function GameScreen({ game }: { game: Game }) {
  const board = useGameBoard(game);
  const wide = useMediaQuery("(min-width: 1024px)");
  useAutoplay({ game, suggestion: board.suggestion, ready: board.ready });

  const over = isOver(game);
  const main = over ? <GameOver game={game} /> : <AdBoard board={board} />;

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-4 pb-16 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        {over ? null : (
          <div className="min-w-0 basis-full empty:hidden lg:flex-1 lg:basis-0">
            <BotGloss suggestion={board.suggestion} />
          </div>
        )}
        <ReputationBar board={board} className="max-lg:w-full" />
      </div>
      {wide ? (
        over ? (
          main
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)_22rem] items-start gap-10">
            {main}
            <ShopPanel game={game} board={board} />
          </div>
        )
      ) : (
        <CompactLayout game={game} board={board} main={main} over={over} />
      )}
    </main>
  );
}

const TAB_TRIGGER =
  "h-full rounded-none text-[0.95rem] text-muted-foreground group-data-[orientation=horizontal]/tabs:after:bottom-[-1px] focus-visible:rounded-md focus-visible:border-transparent focus-visible:outline-none after:bg-lapis data-[state=active]:font-semibold data-[state=active]:text-lapis [&_svg]:opacity-55 data-[state=active]:[&_svg]:opacity-100";

interface CompactLayoutProps {
  game: Game;
  board: GameBoard;
  main: ReactNode;
  over: boolean;
}

function CompactLayout({ game, board, main, over }: CompactLayoutProps) {
  return (
    <Tabs defaultValue="board" className="gap-5">
      <TabsList
        variant="line"
        className="bg-background border-border sticky top-0 z-10 w-full group-data-[orientation=horizontal]/tabs:h-11 gap-0 rounded-none border-b p-0"
      >
        <TabsTrigger value="board" className={TAB_TRIGGER}>
          <SwordIcon className="size-[1.1rem]" />
          Board
        </TabsTrigger>
        <TabsTrigger value="shop" disabled={over} className={TAB_TRIGGER}>
          <SmallCoinIcon className="size-[1.1rem]" />
          Shop
        </TabsTrigger>
      </TabsList>
      <TabsContent value="board">{main}</TabsContent>
      <TabsContent value="shop">
        <ShopPanel game={game} board={board} />
      </TabsContent>
    </Tabs>
  );
}
