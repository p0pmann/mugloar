import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      { test: { name: "unit", include: ["src/**/*.test.ts"] } },
      { test: { name: "live", include: ["live/**/*.test.ts"], testTimeout: 600_000 } },
    ],
  },
});
