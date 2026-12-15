import type { Issue } from "@/contract/quote";
import type { Job } from "./types";

// One function per configuration rule (SPEC §6). Messages, fields and kinds
// match the table exactly.

/** B1: the job has at least one fabric line. The per-line checks come in S2.1. */
export function ruleB1(job: Job): Issue[] {
  if (!job.fabricLines || job.fabricLines.length === 0) {
    return [
      {
        field: "fabricLines",
        rule: "B1",
        kind: "missing",
        message: "Add a fabric and its colours.",
      },
    ];
  }
  return [];
}
