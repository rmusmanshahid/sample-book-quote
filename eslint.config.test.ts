import { spawnSync } from "node:child_process";
import path from "node:path";

// SPEC §3: app/page.tsx and ui/ import nothing from engine/ or data/.
// Each case lints a one-line file through the real ESLint CLI and the
// project's eslint.config.mjs, as if the file lived at the given path.

const eslintBin = path.join(process.cwd(), "node_modules", ".bin", "eslint");

type LintResult = { messages: { ruleId: string | null }[] };

function restrictedImportCount(filePath: string, code: string): number {
  const run = spawnSync(
    eslintBin,
    ["--stdin", "--stdin-filename", filePath, "--format", "json"],
    { input: code, encoding: "utf8" },
  );
  // Exit code 2 means ESLint itself failed (bad config, crash).
  if (run.status === 2 || !run.stdout) {
    throw new Error(`ESLint failed: ${run.stderr}`);
  }
  const [result] = JSON.parse(run.stdout) as LintResult[];
  return result.messages.filter((m) => m.ruleId === "no-restricted-imports")
    .length;
}

describe("import rule: the screen cannot reach engine/ or data/", () => {
  it.each([
    ["src/ui/QuoteForm.tsx", 'import { quoteJob } from "@/engine/quoteJob";'],
    ["src/ui/QuoteForm.tsx", 'import { loadData } from "../data/loader";'],
    ["src/ui/parts/FabricLine.tsx", 'import { rules } from "../../engine/rules";'],
    ["src/ui/QuoteForm.tsx", 'import type { Job } from "@/engine/types";'],
    ["src/app/page.tsx", 'import { data } from "@/data";'],
  ])("rejects in %s: %s", (filePath, code) => {
    expect(restrictedImportCount(filePath, code)).toBe(1);
  });

  it.each([
    ["src/ui/QuoteForm.tsx", 'import type { QuoteResponse } from "@/contract/quote";'],
    ["src/app/page.tsx", 'import type { QuoteRequest } from "@/contract/quote";'],
    ["src/app/api/quote/route.ts", 'import { quoteJob } from "@/engine/quoteJob";'],
    ["src/app/api/catalogue/route.ts", 'import { data } from "@/data/loader";'],
  ])("allows in %s: %s", (filePath, code) => {
    expect(restrictedImportCount(filePath, code)).toBe(0);
  });
});
