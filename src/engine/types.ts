import type { QuoteRequest } from "@/contract/quote";
// Type-only: erased at build time, so the engine never runs the loader.
import type { Data } from "@/data/loader";

/** The job the engine checks and prices: the request as the screen sends it. */
export type Job = QuoteRequest;

export type { Data };

/** A calendar date, "YYYY-MM-DD". */
export type CalendarDate = string;
