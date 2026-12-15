import type { QuoteResponse, Summary } from "@/contract/quote";
import { calculateBasePrice } from "./basePrice";
import { buildQuote } from "./buildQuote";
import { countDistinctSwatches } from "./swatches";
import type { CalendarDate, Data, Job } from "./types";
import { validateJob } from "./validateJob";

/**
 * The single entry point (SPEC §6). Always returns the summary; returns every
 * issue if there are any, otherwise the quote.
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
  const quote = buildQuote(job, calculateBasePrice(job, data, today), data);
  return { valid: true, summary, quote };
}
