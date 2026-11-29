import type { Game } from "@mugloar/game/api";
import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@mugloar/ui/components/tabs";
import { useMediaQuery } from "@mugloar/ui/hooks/use-media-query";
import { useAutoplay } from "../hooks/use-autoplay";
import { type GameBoard, useGameBoard } from "../hooks/use-game-board";
import { isOver } from "../stores/game";
import { AdBoard } from "./ad-board";
import { BotGloss } from "./bot-gloss";
import { GameOver } from "./game-over";
import { Journal } from "./journal";
import { ReputationPanel } from "./reputation-panel";
import { ShopPanel } from "./shop-panel";

export function GameScreen({ game }: { game: Game }) {
  const board = useGameBoard(game);
  const wide = useMediaQuery("(min-width: 1024px)");
  useAutoplay({ game, suggestion: board.suggestion, ready: board.ready });

  const over = isOver(game);
  const main = over ? <GameOver game={game} /> : <AdBoard board={board} />;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 pb-16 sm:px-6">
      {over ? null : <BotGloss suggestion={board.suggestion} />}
      {wide ? (
        <div className="grid grid-cols-[minmax(0,1fr)_22rem] items-start gap-10">
          {main}
          <aside className="flex flex-col gap-8" aria-label="Shop, reputation and journal">
            {over ? null : <ShopPanel game={game} board={board} />}
            <ReputationPanel board={board} />
            <Journal />
          </aside>
        </div>
      ) : (
        <CompactLayout game={game} board={board} main={main} over={over} />
      )}
    </main>
  );
}

interface CompactLayoutProps {
  game: Game;
  board: GameBoard;
  main: ReactNode;
  over: boolean;
}

function CompactLayout({ game, board, main, over }: CompactLayoutProps) {
  return (
    <Tabs defaultValue="board" className="gap-5">
      <TabsList className="bg-background/90 sticky top-0 z-10 grid w-full grid-cols-4 backdrop-blur-sm">
        <TabsTrigger value="board">Board</TabsTrigger>
        <TabsTrigger value="shop" disabled={over}>
          Shop
        </TabsTrigger>
        <TabsTrigger value="reputation">Reputation</TabsTrigger>
        <TabsTrigger value="journal">Journal</TabsTrigger>
      </TabsList>
      <TabsContent value="board">{main}</TabsContent>
      <TabsContent value="shop">
        <ShopPanel game={game} board={board} />
      </TabsContent>
      <TabsContent value="reputation">
        <ReputationPanel board={board} />
      </TabsContent>
      <TabsContent value="journal">
        <Journal />
      </TabsContent>
    </Tabs>
  );
}
