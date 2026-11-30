import type { Game } from "@mugloar/game/api";
import type { Item } from "@mugloar/game/item";
import { CompactNumber } from "@mugloar/ui/components/compact-number";
import { Manicule } from "@mugloar/ui/components/manicule";
import { SmallCoinIcon } from "@mugloar/ui/components/rpg-icons";
import { SealButton } from "@mugloar/ui/components/seal-button";
import { Skeleton } from "@mugloar/ui/components/skeleton";
import { cn } from "@mugloar/ui/lib/utils";
import { ChevronsUp, Coins, Heart, Sparkles, TrendingUp } from "lucide-react";
import type { ReactNode } from "react";
import type { GameBoard } from "../hooks/use-game-board";
import { useTakeTurn, useTurnInProgress } from "../queries/game";
import { useBotIsPlaying } from "../stores/autoplay";
import { useHint } from "../stores/settings";

interface ShopPanelProps {
  game: Game;
  board: GameBoard;
}

interface ItemGroup {
  title?: string;
  effect?: string;
  icon?: ReactNode;
  items: Item[];
}

const ungrouped = (items: readonly Item[]): ItemGroup[] => [{ items: [...items] }];

const groupItems = (items: readonly Item[]): ItemGroup[] =>
  [
    {
      title: "Healing",
      effect: "restores a life",
      icon: <Heart className="size-3.5" aria-hidden="true" />,
      items: items.filter((item) => item.isHealingPotion),
    },
    {
      title: "Training",
      effect: "+1 level each",
      icon: <TrendingUp className="size-3.5" aria-hidden="true" />,
      items: items.filter((item) => item.levels === 1),
    },
    {
      title: "Advanced training",
      effect: "+2 levels each",
      icon: <ChevronsUp className="size-3.5" aria-hidden="true" />,
      items: items.filter((item) => item.levels === 2),
    },
    {
      title: "Curiosities",
      effect: "unknown effect",
      icon: <Sparkles className="size-3.5" aria-hidden="true" />,
      items: items.filter((item) => !item.isHealingPotion && !item.isUpgrade),
    },
  ].filter((group) => group.items.length > 0);

export function ShopPanel({ game, board }: ShopPanelProps) {
  const { shop, memory, suggestion } = board;
  const showSuggestion = useHint("botSuggestion");
  const showEffects = useHint("itemEffects");
  const botPlaying = useBotIsPlaying();
  const suggestedItemId =
    (showSuggestion || botPlaying) && suggestion?.kind === "buy" ? suggestion.item.id : undefined;

  return (
    <section
      aria-labelledby="shop-heading"
      className="border-border bg-card overflow-hidden rounded-xl border"
    >
      <header className="border-border flex items-baseline justify-between gap-4 border-b px-5 py-3">
        <h2 id="shop-heading" className="text-lg font-semibold">
          Shop
        </h2>
        <p className="numerals text-ochre flex items-center gap-1.5 text-sm font-semibold">
          <Coins className="size-4" aria-hidden="true" />
          <CompactNumber value={game.gold} className="font-mono" /> gold to spend
        </p>
      </header>
      {shop.isPending ? (
        <div className="flex flex-col gap-3 p-5">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-10" />
          ))}
        </div>
      ) : shop.isError ? (
        <p className="text-muted-foreground p-5 text-sm">
          The shop is closed. Try again in a moment.
        </p>
      ) : (
        <>
          {(showEffects ? groupItems(shop.data.items) : ungrouped(shop.data.items)).map((group) => (
            <ShopGroup
              key={group.title ?? "all"}
              group={group}
              game={game}
              owned={memory.itemsBought}
              suggestedItemId={suggestedItemId}
            />
          ))}
          <p className="text-muted-foreground border-border border-t px-5 py-2.5 text-xs">
            Every purchase takes a turn. Level {game.level} dragon.
          </p>
        </>
      )}
    </section>
  );
}

interface ShopGroupProps {
  group: ItemGroup;
  game: Game;
  owned: ReadonlyMap<string, number>;
  suggestedItemId: string | undefined;
}

function ShopGroup({ group, game, owned, suggestedItemId }: ShopGroupProps) {
  return (
    <div className="px-5 pt-3 pb-0.5">
      {group.title ? (
        <h3 className="text-muted-foreground flex items-center gap-1.5 text-xs">
          {group.icon}
          <span className="text-foreground font-medium">{group.title}</span>
          <span>· {group.effect}</span>
        </h3>
      ) : null}
      <ul className={cn("divide-border divide-y", group.title && "mt-1")}>
        {group.items.map((item) => (
          <ShopItemRow
            key={item.id}
            item={item}
            game={game}
            owned={owned.get(item.id) ?? 0}
            suggested={item.id === suggestedItemId}
          />
        ))}
      </ul>
    </div>
  );
}

interface ShopItemRowProps {
  item: Item;
  game: Game;
  owned: number;
  suggested: boolean;
}

function ShopItemRow({ item, game, owned, suggested }: ShopItemRowProps) {
  const botPlaying = useBotIsPlaying();
  const turnInProgress = useTurnInProgress();
  const { mutate: takeTurn } = useTakeTurn();
  const shortBy = item.cost - game.gold;
  const affordable = shortBy <= 0;

  return (
    <li
      data-suggested={suggested || undefined}
      className={cn(
        "-mx-2 grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-3 rounded-md px-2 py-1.5",
        suggested && "bg-vermilion/[0.06]",
      )}
    >
      <div className="min-w-0">
        <p className="text-sm leading-snug font-medium text-pretty">
          {suggested ? (
            <Manicule
              className="text-vermilion mr-2 inline-block h-3 align-[-0.05em]"
              aria-label="The bot's choice"
              role="img"
              aria-hidden={false}
            />
          ) : null}
          {item.name}{" "}
          {owned > 0 ? (
            <span className="bg-accent text-accent-foreground numerals ml-1 inline-block rounded px-1.5 align-[0.1em] text-[0.7rem] leading-normal font-semibold whitespace-nowrap">
              ×{owned}
            </span>
          ) : null}{" "}
          {affordable ? null : (
            <span className="text-muted-foreground ml-1 text-xs font-normal whitespace-nowrap">
              {shortBy} short
            </span>
          )}
        </p>
      </div>
      <span
        className={cn(
          "numerals text-sm font-semibold",
          affordable ? "text-ochre" : "text-muted-foreground",
        )}
      >
        {item.cost}
      </span>
      <SealButton
        seal={<SmallCoinIcon className="size-3.5" />}
        highlighted={suggested}
        className="py-0.5"
        disabled={!affordable || botPlaying || turnInProgress}
        onClick={() => takeTurn({ action: { kind: "buy", item }, actor: "you" })}
        aria-label={`Buy ${item.name} for ${item.cost} gold`}
      >
        Buy
      </SealButton>
    </li>
  );
}
