import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Engine reports/artifacts are free-form JSON from the V1 engine.
    // Typing them fully is Phase 2+ work; until then `any` is a warning.
    rules: { "@typescript-eslint/no-explicit-any": "warn" },
  },
  {
    // Ported V1 engine (plain JS): keep it byte-close to the reference.
    files: ["lib/engine/**/*.js"],
    rules: { "import/no-anonymous-default-export": "off", "@typescript-eslint/no-unused-vars": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
