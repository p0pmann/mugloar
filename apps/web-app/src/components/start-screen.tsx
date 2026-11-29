import { Button } from "@mugloar/ui/components/button";
import { Loader2 } from "lucide-react";
import { useStartGame } from "../queries/game";
import { useAutoplayStore } from "../stores/autoplay";

export function StartScreen() {
  const startGame = useStartGame();
  const setAutoplay = useAutoplayStore((state) => state.setEnabled);

  const start = () => {
    setAutoplay(false);
    startGame.mutate();
  };

  return (
    <main className="mx-auto grid w-full max-w-6xl flex-1 content-start items-center gap-10 lg:content-center px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:py-16">
      <div className="flex max-w-xl flex-col gap-6">
        <p className="first-letter:font-display first-letter:text-lapis text-2xl leading-snug font-medium text-pretty first-letter:float-left first-letter:mt-1.5 first-letter:mr-3 first-letter:text-[4.5rem] first-letter:leading-[0.8] first-letter:font-semibold sm:text-3xl sm:first-letter:text-[5.25rem]">
          The people of Mugloar leave their troubles on the board. You and your dragon pick which
          ones to take on.
        </p>
        <p className="text-muted-foreground text-pretty">
          Every job is a gamble with a reward. Spend the gold on potions and training, and reach
          1000 points before your lives run out. Stuck? Hand the reins to the bot in Settings and
          watch how it plays.
        </p>
        <Button size="lg" className="sm:self-start" disabled={startGame.isPending} onClick={start}>
          {startGame.isPending ? <Loader2 className="animate-spin" /> : null}
          Start a game
        </Button>
      </div>
      <img
        src="/art/dragon.webp"
        alt="A sketch of a dragon peering out of a wooden barn, a smouldering tree beside it"
        width={1000}
        height={620}
        className="w-full max-w-xl justify-self-center opacity-85 lg:max-w-2xl"
      />
    </main>
  );
}
