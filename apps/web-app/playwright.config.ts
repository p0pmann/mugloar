import { defineConfig, devices, type Project } from "@playwright/test";

const PORT = 3100;
const externalBaseUrl = process.env.E2E_BASE_URL;
const browsers = (process.env.E2E_BROWSERS ?? "chromium,firefox,webkit").split(",");

const desktop = { width: 1440, height: 900 };
const tablet = { width: 820, height: 1180 };
const phone = { width: 390, height: 844 };

const projects: (Project & { browser: string })[] = [
  {
    browser: "chromium",
    name: "chrome-desktop",
    use: { ...devices["Desktop Chrome"], viewport: desktop },
  },
  {
    browser: "chromium",
    name: "chrome-tablet",
    use: { ...devices["Desktop Chrome"], viewport: tablet, hasTouch: true },
  },
  { browser: "chromium", name: "chrome-mobile", use: { ...devices["Pixel 7"] } },
  {
    browser: "firefox",
    name: "firefox-desktop",
    use: { ...devices["Desktop Firefox"], viewport: desktop },
  },
  {
    browser: "firefox",
    name: "firefox-tablet",
    use: { ...devices["Desktop Firefox"], viewport: tablet },
  },
  {
    browser: "firefox",
    name: "firefox-mobile",
    use: { ...devices["Desktop Firefox"], viewport: phone },
  },
  {
    browser: "webkit",
    name: "safari-desktop",
    use: { ...devices["Desktop Safari"], viewport: desktop },
  },
  { browser: "webkit", name: "safari-tablet", use: { ...devices["iPad (gen 7)"] } },
  { browser: "webkit", name: "safari-mobile", use: { ...devices["iPhone 15"] } },
];

export default defineConfig({
  testDir: "./e2e",
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: externalBaseUrl ?? `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: projects
    .filter(({ browser }) => browsers.includes(browser))
    .map(({ browser: _browser, ...project }) => project),
  webServer: externalBaseUrl
    ? undefined
    : {
        command: `bunx vite build && bunx vite preview --port ${PORT} --strictPort`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: false,
        timeout: 120_000,
      },
});
