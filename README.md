# Dragons of Mugloar

A test task from [Bigbank](https://www.bigbank.eu/), built on the [Dragons of Mugloar](https://dragonsofmugloar.com/) game API.

- [Backend task](TASK-BACKEND.md): a program that plays the game on its own and reliably scores at least 1000 points
- [Frontend task](TASK-FRONTEND.md): a web app for playing the game yourself

## Structure

- `apps/cli` – command-line app that plays one game with the bot
- `apps/web-app` – TanStack Start web app for the frontend task: play yourself or let the bot play
- `packages/game` – API client (Zod-validated) and game knowledge: ads, shop, items, reputation
- `packages/bot` – the bot: rules, strategies, memory and game logs
- `packages/ui` – shadcn/ui components and the design tokens the web app is built from
- `tooling` – shared TypeScript, oxlint and oxfmt configs
- `assets` – images used by the task descriptions

## Requirements

- [Bun](https://bun.sh) 1.4 or newer
- Internet access to `https://dragonsofmugloar.com`, which hosts the game API

Install dependencies once, from the repository root:

```bash
bun install
```

## Command-line bot

Plays one full game with the bot and prints the result:

```bash
bun run start
```

The bot plays until it runs out of lives. That usually takes a few minutes, because requests are spaced out to respect the API's rate limit. At the end it prints the game id, final score and turn count, attempts per ad type, items bought and the reputation it measured. Each game is also logged as JSON in `apps/cli/logs/games/`.

## Web app

Start the development server, then open [http://localhost:3000](http://localhost:3000):

```bash
bun run dev
```

Production build and local preview (served at [http://localhost:4173](http://localhost:4173)):

```bash
bun run --cwd apps/web-app build
bun run --cwd apps/web-app preview
```

## Checks and tests

```bash
bun run check     # typecheck, lint, format check and unit tests
bun run test:e2e  # Playwright tests of the web app
```

Before the first end-to-end run, install the browsers with `bunx playwright install` in `apps/web-app`.

The Playwright tests build the app and run against the production preview, with a deterministic fake of the game API (`apps/web-app/e2e/fake-api.ts`).
