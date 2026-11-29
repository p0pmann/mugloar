import react from "@mugloar/oxlint-config/react";
import { defineConfig } from "oxlint";

export default defineConfig({
  ...react,
  rules: {
    ...react.rules,
    "import/no-unassigned-import": [
      "warn",
      { allow: ["**/*.css", "@testing-library/jest-dom/vitest"] },
    ],
  },
  overrides: [
    ...(react.overrides ?? []),
    {
      files: ["e2e/**"],
      rules: { "react/rules-of-hooks": "off" },
    },
  ],
});
