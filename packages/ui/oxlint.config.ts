import react from "@mugloar/oxlint-config/react";
import { defineConfig } from "oxlint";

export default defineConfig({
  ...react,
  rules: {
    ...react.rules,
    "react/only-export-components": "off",
  },
});
