import type { QuoteResponse, Summary } from "@/contract/quote";
import { ruleB1 } from "./rules";
import { countDistinctSwatches } from "./swatches";
import type { CalendarDate, Data, Job } from "./types";

/**
 * The single entry point (SPEC §6). Always returns the summary; returns the
 * issues if there are any.
 */
export function quoteJob(
  job: Job,
  data: Data,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- rule B7 uses it from S2.1
  today: CalendarDate,
): QuoteResponse {
  const summary: Summary = {
    distinctSwatches: countDistinctSwatches(job),
    bookCapacity: data.rules.bookCapacity,
  };
  const issues = ruleB1(job);
  if (issues.length > 0) {
    return { valid: false, summary, issues };
  }
  return { valid: true, summary };
}
