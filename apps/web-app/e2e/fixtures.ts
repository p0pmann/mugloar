import { type Page, test as base, expect } from "@playwright/test";
import { FakeGame, type FakeGameOptions } from "./fake-api";

interface StartOptions extends FakeGameOptions {
  hints?: boolean;
}

interface Fixtures {
  startGame: (options?: StartOptions) => Promise<FakeGame>;
}

const ALL_HINTS = {
  chance: true,
  value: true,
  adTypes: true,
  botSuggestion: true,
  reputationEstimate: true,
  itemEffects: true,
};

export const test = base.extend<Fixtures>({
  startGame: async ({ page }, use) => {
    await use(async ({ hints = true, ...options } = {}) => {
      const fake = new FakeGame(options);
      await fake.install(page);
      if (hints) {
        await page.addInitScript((enabled) => {
          if (localStorage.getItem("mugloar-settings")) return;
          localStorage.setItem(
            "mugloar-settings",
            JSON.stringify({ state: { hints: enabled, sort: "value" }, version: 1 }),
          );
        }, ALL_HINTS);
      }
      await page.goto("/");
      await page.getByRole("button", { name: "Start a game" }).click();
      await expect(page.getByRole("list", { name: "Ads" })).toBeVisible();
      return fake;
    });
  },
});

export { expect };

export const isCompact = (page: Page) => (page.viewportSize()?.width ?? 0) < 1024;

export async function openTab(page: Page, name: "Board" | "Shop") {
  if (isCompact(page)) await page.getByRole("tab", { name }).click();
}

export const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 640;

/** The reputation controls: inline on wider screens, in a bottom sheet on phones. */
export async function openReputation(page: Page) {
  if (!isPhone(page)) return page.getByRole("region", { name: "Reputation" });
  await page.getByRole("button", { name: /^Reputation:/ }).click();
  const sheet = page.getByRole("dialog", { name: "Reputation" });
  await expect(sheet).toBeVisible();
  return sheet;
}

export async function openSettings(page: Page) {
  await page.getByRole("button", { name: "Settings" }).filter({ visible: true }).click();
  await expect(page.getByRole("dialog", { name: "Settings" })).toBeVisible();
}

export const stat = (page: Page, label: string) =>
  page.locator("dl[aria-label='Game status'] > div").filter({ hasText: label }).locator("dd");
