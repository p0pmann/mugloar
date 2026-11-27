import { defineConfig } from "oxlint";
import rules from "./rules.ts";

export default defineConfig({
  ...rules,
  ignorePatterns: ["**/routeTree.gen.ts"],
  env: { builtin: true, node: true },
  options: {
    typeAware: true,
    denyWarnings: true,
    reportUnusedDisableDirectives: "error",
  },
});
