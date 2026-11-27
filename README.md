# Dragons of Mugloar

A test task from [Bigbank](https://www.bigbank.eu/), built on the [Dragons of Mugloar](https://dragonsofmugloar.com/) game API.

- [Backend task](TASK-BACKEND.md): a program that plays the game on its own and reliably scores at least 1000 points
- [Frontend task](TASK-FRONTEND.md): a web app for playing the game yourself

## Structure

- `apps/cli` – command-line app that plays one game with the bot
- `apps/web-app` – TanStack Start web app for the frontend task
- `packages/game` – API client and game knowledge: ads, shop, items, reputation
- `packages/bot` – the bot: rules, strategies, memory and game logs
- `tooling` – shared TypeScript, oxlint and oxfmt configs
- `assets` – images used by the task descriptions

## Getting started

```bash
bun install
bun run start   # play one game with the bot
bun run dev     # start the web app
bun run check   # typecheck, lint, format check and tests
```
