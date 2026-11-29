import { BotMemory } from "@mugloar/bot/memory";
import { testMessage } from "@mugloar/game/test-fixtures";
import { TooltipProvider } from "@mugloar/ui/components/tooltip";
import { QueryClient, QueryClientProvider, type UseQueryResult } from "@tanstack/react-query";
import { act, render, screen, within } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";
import type { Action } from "@mugloar/bot/action";
import type { GameBoard } from "../hooks/use-game-board";
import { useAutoplayStore } from "../stores/autoplay";
import { DEFAULT_SETTINGS, useSettingsStore } from "../stores/settings";
import { AdBoard } from "./ad-board";

const escort = testMessage({
  adId: "escort",
  message: "Escort Godiva Hunt to savannah",
  reward: 40,
  probability: "Walk in the park",
});
const diamond = testMessage({
  adId: "diamond",
  message: "Steal super awesome diamond from the Prince",
  reward: 160,
  probability: "Playing with fire",
});

const suggestion: Action = { kind: "solve", message: escort };

const boardWith = (messages: GameBoard["messages"]["data"]): GameBoard =>
  ({
    messages: { status: "success", data: messages, isFetching: false } as UseQueryResult<
      typeof messages
    >,
    shop: { status: "pending" },
    memory: new BotMemory(),
    suggestion,
    ready: true,
  }) as GameBoard;

const renderBoard = (board: GameBoard) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <TooltipProvider>
        <AdBoard board={board} />
      </TooltipProvider>
    </QueryClientProvider>,
  );

const rows = () => within(screen.getByRole("list", { name: "Ads" })).getAllByRole("listitem");

const ALL_HINTS = {
  chance: true,
  value: true,
  adTypes: true,
  botSuggestion: true,
  reputationEstimate: true,
  itemEffects: true,
};

beforeEach(() => {
  useSettingsStore.setState({ ...DEFAULT_SETTINGS, hints: ALL_HINTS });
  useAutoplayStore.setState({ enabled: false, paused: false });
});

test("lists ads by expected value with their figures", () => {
  renderBoard(boardWith([escort, diamond]));

  const [first, second] = rows();
  expect(first).toHaveTextContent("Steal super awesome diamond");
  expect(first).toHaveTextContent("Steal diamond");
  expect(second).toHaveTextContent("85%");
  expect(second).toHaveTextContent("34");
});

test("marks the bot's choice and hides it when the hint is off", () => {
  renderBoard(boardWith([escort, diamond]));
  expect(screen.getAllByText(/Bot's choice/)).toHaveLength(1);

  act(() => useSettingsStore.getState().setHint("botSuggestion", false));
  expect(screen.queryByText(/Bot's choice/)).toBeNull();
});

test("hides hint figures that are switched off", () => {
  useSettingsStore.getState().setHint("chance", false);
  useSettingsStore.getState().setHint("value", false);
  renderBoard(boardWith([escort]));

  expect(rows()[0]).not.toHaveTextContent("85%");
  expect(screen.queryByText("value")).toBeNull();
});

test("disables solving while the bot is playing", () => {
  useAutoplayStore.setState({ enabled: true, paused: false });
  renderBoard(boardWith([escort]));

  expect(screen.getByRole("button", { name: /Solve: Escort/ })).toBeDisabled();
});

test("shows an empty board", () => {
  renderBoard(boardWith([]));

  expect(screen.getByText(/The board is empty/)).toBeInTheDocument();
});

test("abbreviates large rewards and values", () => {
  const heist = testMessage({
    adId: "heist",
    message: "Steal the royal treasury",
    reward: 1_234_567,
    probability: "Walk in the park",
  });
  renderBoard(boardWith([heist]));

  const [row] = rows();
  expect(row).toHaveTextContent("1.2M");
  expect(row).toHaveTextContent("1,234,567");
});
