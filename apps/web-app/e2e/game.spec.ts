import { FakeGame } from "./fake-api";
import {
  expect,
  isCompact,
  isPhone,
  openReputation,
  openSettings,
  openTab,
  stat,
  test,
} from "./fixtures";

test("starts a game and shows the status and the board", async ({ page, startGame }) => {
  await startGame();

  await expect(stat(page, "Score")).toHaveText(/^0/);
  await expect(stat(page, "Lives")).toHaveText("3");
  await expect(page.getByRole("list", { name: "Ads" }).getByRole("listitem")).toHaveCount(8);
});

test("decodes encrypted ads", async ({ page, startGame }) => {
  await startGame({ encryptFirstAd: true });

  await expect(page.getByText("Escort Godiva Hunt to savannah in Skeletonbrook")).toBeVisible();
});

test("solving an ad updates the score and gold", async ({ page, startGame }) => {
  await startGame();

  await page
    .getByRole("button", { name: "Solve: Escort Godiva Hunt to savannah in Skeletonbrook" })
    .click();

  await expect(stat(page, "Score")).toHaveText(/^47/);
  await expect(stat(page, "Gold")).toHaveText("47");
  await expect(stat(page, "Turn")).toHaveText("1");
  await expect(page.getByText("You successfully solved the mission!")).toBeVisible();
});

test("failing an ad costs a life", async ({ page, startGame }) => {
  await startGame();

  await page.getByRole("button", { name: "Solve: Kill Thomas Jarvis with a breakfast" }).click();

  await expect(stat(page, "Lives")).toHaveText("2");
});

test("buys items from the shop only when affordable", async ({ page, startGame }) => {
  await startGame({ gold: 120 });
  await openTab(page, "Shop");

  await expect(page.getByRole("button", { name: "Buy Claw Honing for 300 gold" })).toBeDisabled();
  await page.getByRole("button", { name: "Buy Healing potion for 50 gold" }).click();

  await expect(stat(page, "Lives")).toHaveText("4");
  await expect(stat(page, "Gold")).toHaveText("70");
  await expect(
    page.getByRole("button", { name: "Buy Claw Sharpening for 100 gold" }),
  ).toBeDisabled();
});

test("investigates reputation", async ({ page, startGame }) => {
  const fake = await startGame();
  fake.reputation = { people: 3, state: -1, underworld: 0 };
  const reputation = await openReputation(page);

  await reputation.getByRole("button", { name: /^Investigate/ }).click();

  await expect(reputation.getByText("Investigated on turn 1")).toBeVisible();
  await expect(reputation.getByRole("group", { name: "People" })).toContainText("+3");
  await expect(reputation.getByRole("group", { name: "State" })).toContainText("-1");

  if (isPhone(page)) {
    // The summary row shows the measured values once investigated, not the estimate.
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: /^Reputation:/ })).toHaveText(
      /People\+3State-1Underworld0/,
    );
  }
});

test("hints start off and the player's choice is remembered", async ({ page, startGame }) => {
  await startGame({ hints: false });
  const firstAd = page.getByRole("list", { name: "Ads" }).getByRole("listitem").first();
  await expect(firstAd).not.toContainText("%");
  await expect(page.getByText(/The bot would/)).toBeHidden();

  await openSettings(page);
  await page.getByRole("switch", { name: "Success chance" }).click();
  await page.getByRole("switch", { name: "Bot's suggestion" }).click();
  await page.keyboard.press("Escape");

  await expect(firstAd).toContainText("%");
  await expect(page.getByText(/The bot would/)).toBeVisible();

  await page.reload();
  await expect(page.getByRole("list", { name: "Ads" }).getByRole("listitem").first()).toContainText(
    "%",
  );
  await openSettings(page);
  await expect(page.getByRole("switch", { name: "Expected value" })).not.toBeChecked();
});

test("the bot plays, pauses and hands control back", async ({ page, startGame }) => {
  await startGame();

  await openSettings(page);
  await page.getByRole("switch", { name: "Let the bot play" }).click();
  await page.keyboard.press("Escape");

  await expect(stat(page, "Turn")).not.toHaveText("0", { timeout: 10_000 });
  await expect(page.getByRole("button", { name: /^Solve:/ }).first()).toBeDisabled();

  await page.getByRole("button", { name: "Pause" }).click();
  await expect(page.getByRole("button", { name: "Resume" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Solve:/ }).first()).toBeEnabled();

  await page.getByRole("button", { name: "Take over" }).click();
  await expect(page.getByRole("button", { name: "Pause" })).toBeHidden();
});

test("the game ends when the last life is lost", async ({ page, startGame }) => {
  await startGame({ lives: 1 });

  await page.getByRole("button", { name: "Solve: Kill Thomas Jarvis with a breakfast" }).click();

  await expect(page.getByRole("heading", { name: "The dragon needs a rest." })).toBeVisible();
  await expect(page.getByRole("button", { name: "Play again" })).toBeVisible();
});

test("the game survives a reload", async ({ page, startGame }) => {
  await startGame();
  await page
    .getByRole("button", { name: "Solve: Escort Godiva Hunt to savannah in Skeletonbrook" })
    .click();
  await expect(stat(page, "Turn")).toHaveText("1");

  await page.reload();

  await expect(stat(page, "Score")).toHaveText(/^47/);
  await expect(page.getByRole("list", { name: "Ads" })).toBeVisible();
});

test("layout fits the viewport without horizontal scrolling", async ({ page, startGame }) => {
  await startGame();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  if (isCompact(page)) {
    await expect(page.getByRole("tab", { name: "Shop" })).toBeVisible();
  } else {
    await expect(page.getByRole("heading", { name: "Shop" })).toBeVisible();
  }
});

test("large numbers are abbreviated and show in full on hover", async ({ page, startGame }) => {
  await startGame({ gold: 1_234_567, score: 12_219 });

  await expect(stat(page, "Gold")).toHaveText(/1\.2M/);
  await expect(stat(page, "Score")).toHaveText(/12\.2K/);

  await stat(page, "Gold").getByText("1.2M").hover();
  await expect(page.getByRole("tooltip")).toHaveText("1,234,567");
});

test("a malformed API response shows a recoverable message instead of a blank page", async ({
  page,
}) => {
  await page.addInitScript(() => {
    sessionStorage.setItem(
      "mugloar-game",
      JSON.stringify({
        state: {
          game: { gameId: "broken", lives: 3, gold: 0, level: 0, score: 0, highScore: 0, turn: 0 },
          reputation: null,
        },
        version: 1,
      }),
    );
  });
  await page.route("https://dragonsofmugloar.com/api/v2/**", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "{}" }),
  );
  await page.goto("/");

  await expect(page.getByText("The board could not be read")).toBeVisible();
});

test("the bot's reputation estimate survives a reload", async ({ page, startGame }) => {
  await startGame();
  await page
    .getByRole("button", {
      name: "Solve: Help Rajesh Jeffery to write their biographical novel about their turnips",
    })
    .click();
  await expect(stat(page, "Turn")).toHaveText("1");

  await page.reload();

  const reputation = await openReputation(page);
  await expect(reputation.getByRole("group", { name: "People" })).toContainText("≈+1");
});

test("the bot keeps playing after a reload", async ({ page, startGame }) => {
  await startGame();
  await openSettings(page);
  await page.getByRole("switch", { name: "Let the bot play" }).click();
  await page.keyboard.press("Escape");
  await expect(stat(page, "Turn")).not.toHaveText("0");
  await expect(page.getByRole("button", { name: /^Solve:/ }).first()).toBeDisabled();

  await page.reload();

  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Resume" })).toBeHidden();
  const turnAfterReload = Number(await stat(page, "Turn").innerText());
  await expect(stat(page, "Turn")).not.toHaveText(String(turnAfterReload));
});

test("buttons show a pointer cursor", async ({ page, startGame }) => {
  await startGame();

  const cursor = await page
    .getByRole("button", { name: /^Solve:/ })
    .first()
    .evaluate((element) => getComputedStyle(element).cursor);
  expect(cursor).toBe("pointer");
});

test("ad rows keep one height whatever their text length", async ({ page, startGame }) => {
  await startGame();

  const heights = await page
    .getByRole("list", { name: "Ads" })
    .getByRole("listitem")
    .evaluateAll((rows) => rows.map((row) => row.clientHeight));
  expect(new Set(heights).size).toBe(1);
});

test("item effects are hidden until the hint is switched on", async ({ page, startGame }) => {
  await startGame({ hints: false });
  await openTab(page, "Shop");
  const shop = page.getByRole("region", { name: "Shop" });
  await expect(shop.getByRole("button", { name: /Buy Claw Honing/ })).toBeVisible();
  await expect(shop.getByText("+1 level each")).toBeHidden();

  await openSettings(page);
  await page.getByRole("switch", { name: "Item effects" }).click();
  await page.keyboard.press("Escape");

  await expect(shop.getByText("Advanced training")).toBeVisible();
  await expect(shop.getByText("· +2 levels each")).toBeVisible();
});

test("the board does not move when the bot's suggestion arrives", async ({ page }) => {
  await new FakeGame().install(page);
  const { promise: shopHeld, resolve: releaseShop } = Promise.withResolvers<void>();
  await page.route("https://dragonsofmugloar.com/api/v2/*/shop", async (route) => {
    await shopHeld;
    await route.fallback();
  });
  await page.addInitScript(() => {
    localStorage.setItem(
      "mugloar-settings",
      JSON.stringify({ state: { hints: { botSuggestion: true }, sort: "value" }, version: 1 }),
    );
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Start a game" }).click();
  const board = page.getByRole("list", { name: "Ads" });
  await expect(board).toBeVisible();
  const before = (await board.boundingBox())?.y;

  releaseShop();
  await expect(page.getByText(/The bot would/)).toBeVisible();

  expect((await board.boundingBox())?.y).toBe(before);
});
