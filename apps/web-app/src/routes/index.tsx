import { createFileRoute } from "@tanstack/react-router";
import { AppHeader } from "../components/app-header";
import { GameScreen } from "../components/game-screen";
import { StartScreen } from "../components/start-screen";
import { useGameStore } from "../stores/game";

export const Route = createFileRoute("/")({
  ssr: false,
  component: Home,
});

function Home() {
  const game = useGameStore((state) => state.game);
  return (
    <div className="top-rule flex min-h-dvh flex-col">
      <AppHeader game={game} />
      {game ? <GameScreen key={game.gameId} game={game} /> : <StartScreen />}
    </div>
  );
}
