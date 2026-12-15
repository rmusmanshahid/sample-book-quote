import type { QuoteResponse, Summary } from "@/contract/quote";
import { countDistinctSwatches } from "./swatches";
import type { CalendarDate, Data, Job } from "./types";
import { validateJob } from "./validateJob";

/**
 * The single entry point (SPEC §6). Always returns the summary; returns every
 * issue if there are any. A job with no issues returns the summary only, until
 * S3.3 adds the quote.
 */
export function quoteJob(job: Job, data: Data, today: CalendarDate): QuoteResponse {
  const summary: Summary = {
    distinctSwatches: countDistinctSwatches(job),
    bookCapacity: data.rules.bookCapacity,
  };
  const issues = validateJob(job, data, today);
  if (issues.length > 0) {
    return { valid: false, summary, issues };
  }
  return { valid: true, summary };
}
