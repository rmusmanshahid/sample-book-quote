import type { CatalogueResponse } from "@/contract/catalogue";
import type { QuoteRequest, QuoteResponse } from "@/contract/quote";

/** Reads a JSON body, treating anything but HTTP 200 as a failure. */
async function readJson<T>(response: Response): Promise<T> {
  if (response.status !== 200) {
    throw new Error(`Request failed with HTTP ${response.status}`);
  }
  return (await response.json()) as T;
}

export async function fetchCatalogue(): Promise<CatalogueResponse> {
  return readJson(await fetch("/api/catalogue"));
}

export async function requestQuote(job: QuoteRequest): Promise<QuoteResponse> {
  return readJson(
    await fetch("/api/quote", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(job),
    }),
  );
}
