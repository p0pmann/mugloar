import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@mugloar/ui/components/dialog";
import { Button } from "@mugloar/ui/components/button";
import { Label } from "@mugloar/ui/components/label";
import { Separator } from "@mugloar/ui/components/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@mugloar/ui/components/sheet";
import { Switch } from "@mugloar/ui/components/switch";
import { Settings } from "lucide-react";
import { useId } from "react";
import { useStartGame } from "../queries/game";
import { useAutoplayStore } from "../stores/autoplay";
import { useGameStore } from "../stores/game";
import { type Hint, useSettingsStore } from "../stores/settings";

const HINTS: { hint: Hint; label: string; description: string }[] = [
  {
    hint: "chance",
    label: "Success chance",
    description: "Turn each odds label into a percentage.",
  },
  {
    hint: "value",
    label: "Expected value",
    description: "Reward × chance, and sort the board by it.",
  },
  {
    hint: "adTypes",
    label: "Ad types & risks",
    description: "Colour initials by kind of job; flag thefts and long shots.",
  },
  {
    hint: "botSuggestion",
    label: "Bot's suggestion",
    description: "Point at the move the bot would make next.",
  },
  {
    hint: "reputationEstimate",
    label: "Reputation estimate",
    description: "Show the bot's guess at your standing between investigations.",
  },
  {
    hint: "itemEffects",
    label: "Item effects",
    description: "Show what each shop item does and group items by strength.",
  },
];

export function SettingsSheet() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" aria-label="Settings">
          <Settings />
          <span className="hidden sm:inline">Settings</span>
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-md">
        <SheetHeader className="pb-6">
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>
            Hand the game to the bot, and choose which hints you see.
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-6 px-4 pb-8">
          <AutoplaySettings />
          <Separator />
          <section className="flex flex-col gap-4" aria-labelledby="hints-heading">
            <h3 id="hints-heading" className="font-semibold">
              Hints
            </h3>
            {HINTS.map((hint) => (
              <HintSwitch key={hint.hint} {...hint} />
            ))}
          </section>
          <Separator />
          <NewGame />
        </div>
      </SheetContent>
    </Sheet>
  );
}

function AutoplaySettings() {
  const enabled = useAutoplayStore((state) => state.enabled);
  const setEnabled = useAutoplayStore((state) => state.setEnabled);
  const id = useId();

  return (
    <section className="flex flex-col gap-4" aria-labelledby={`${id}-heading`}>
      <h3 id={`${id}-heading`} className="font-semibold">
        Autoplay
      </h3>
      <div className="flex items-start justify-between gap-4">
        <div>
          <Label htmlFor={`${id}-switch`}>Let the bot play</Label>
          <p className="text-muted-foreground mt-1 text-sm">
            It plays the board you see, one turn at a time. Pause or take over whenever you like.
          </p>
        </div>
        <Switch id={`${id}-switch`} checked={enabled} onCheckedChange={setEnabled} />
      </div>
    </section>
  );
}

function HintSwitch({
  hint,
  label,
  description,
}: {
  hint: Hint;
  label: string;
  description: string;
}) {
  const enabled = useSettingsStore((state) => state.hints[hint]);
  const setHint = useSettingsStore((state) => state.setHint);
  const id = useId();

  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <Label htmlFor={id}>{label}</Label>
        <p className="text-muted-foreground mt-1 text-sm">{description}</p>
      </div>
      <Switch id={id} checked={enabled} onCheckedChange={(checked) => setHint(hint, checked)} />
    </div>
  );
}

function NewGame() {
  const startGame = useStartGame();
  const hasGame = useGameStore((state) => state.game !== null);

  return (
    <section className="flex flex-col gap-3">
      <h3 className="font-semibold">Game</h3>
      <Dialog>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            disabled={!hasGame || startGame.isPending}
            className="self-start"
          >
            Start a new game
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Abandon this game?</DialogTitle>
            <DialogDescription>
              Your current score is lost and a fresh game begins.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Keep playing</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button variant="destructive" onClick={() => startGame.mutate()}>
                Start a new game
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
