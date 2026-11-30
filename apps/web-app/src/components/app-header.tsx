import { CompactNumber } from "@mugloar/ui/components/compact-number";
import {
  CoinIcon,
  HeartIcon,
  HourglassIcon,
  LevelUpIcon,
  StarIcon,
} from "@mugloar/ui/components/rpg-icons";
import { Stat, StatList } from "@mugloar/ui/components/stat";
import { useTweenedNumber } from "@mugloar/ui/hooks/use-tweened-number";
import { cn } from "@mugloar/ui/lib/utils";
import type { Game } from "@mugloar/game/api";
import { SettingsSheet } from "./settings-sheet";

export const SCORE_GOAL = 1000;

export function AppHeader({ game }: { game: Game | null }) {
  return (
    <header
      className={cn(
        "mx-auto flex w-full flex-col gap-3 px-4 pt-5 pb-3 sm:px-6 sm:pt-6 xl:flex-row xl:items-end xl:gap-8",
        game ? "max-w-7xl" : "max-w-6xl",
      )}
    >
      <div className="flex items-center justify-between gap-4 xl:mr-auto">
        <h1 className="font-display text-lapis text-[1.9rem] leading-none sm:text-[2.2rem]">
          Dragons of Mugloar
        </h1>
        <div className="xl:hidden">
          <SettingsSheet />
        </div>
      </div>
      {game ? <GameStats game={game} /> : null}
      <div className="hidden xl:block">
        <SettingsSheet />
      </div>
    </header>
  );
}

function GameStats({ game }: { game: Game }) {
  const reached = game.score >= SCORE_GOAL;
  const score = useTweenedNumber(game.score);
  const gold = useTweenedNumber(game.gold);
  const level = useTweenedNumber(game.level);
  const turn = useTweenedNumber(game.turn);

  return (
    <StatList aria-label="Game status" characters={6}>
      <Stat
        label="Score"
        icon={<StarIcon />}
        value={<CompactNumber value={score} />}
        className={cn(reached && "[&_dd]:text-verdigris")}
      />
      <Stat
        label="Gold"
        icon={<CoinIcon />}
        value={<CompactNumber value={gold} />}
        className="[&_dd]:text-ochre"
      />
      <Stat
        label="Lives"
        icon={<HeartIcon />}
        value={game.lives}
        className={cn(game.lives <= 1 && "[&_dd]:text-vermilion")}
      />
      <Stat label="Level" icon={<LevelUpIcon />} value={level} />
      <Stat label="Turn" icon={<HourglassIcon />} value={turn} />
    </StatList>
  );
}
