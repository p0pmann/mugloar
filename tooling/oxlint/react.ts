import { defineConfig } from "oxlint";
import rules from "./rules.ts";

export default defineConfig({
  ...rules,
  plugins: [...(rules.plugins ?? []), "react"],
  env: { builtin: true, browser: true },
  rules: {
    ...rules.rules,
    "import/no-unassigned-import": ["warn", { allow: ["**/*.css"] }],
    "react/react-in-jsx-scope": "off",
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { allowConstantExport: true }],
  },
  overrides: [
    {
      files: ["**/routes/**"],
      rules: { "react/only-export-components": "off" },
    },
  ],
});
