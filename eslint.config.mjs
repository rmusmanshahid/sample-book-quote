import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // SPEC §3: the screen imports nothing from engine/ or data/. It may use
  // types from contract/ and call the two APIs. Do not disable this rule.
  {
    files: ["src/app/page.tsx", "src/ui/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/engine",
                "@/engine/**",
                "@/data",
                "@/data/**",
                "**/engine",
                "**/engine/**",
                "**/data",
                "**/data/**",
              ],
              message:
                "The screen must not import from engine/ or data/. Use types from contract/ and call the APIs.",
            },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Test output:
    "coverage/**",
  ]),
]);

export default eslintConfig;
