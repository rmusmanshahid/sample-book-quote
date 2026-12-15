"use client";

import { useEffect, useState } from "react";
import type { QuoteResponse } from "@/contract/quote";
import { fetchCatalogue, requestQuote } from "./api";
import { emptyJob } from "./emptyJob";

const loadFailedMessage =
  "The quote could not be loaded. Refresh the page to try again.";

/**
 * The single screen (SPEC §7). It shows only what the two APIs return: no
 * rule checking and no price arithmetic happen here.
 */
export function QuoteScreen() {
  const [response, setResponse] = useState<QuoteResponse | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let current = true;
    async function load() {
      try {
        // The form is built from the catalogue in S2.2; for now it is only
        // fetched, so a failure stops the job being sent.
        await fetchCatalogue();
        const quote = await requestQuote(emptyJob);
        if (current) setResponse(quote);
      } catch {
        if (current) setLoadFailed(true);
      }
    }
    load();
    return () => {
      current = false;
    };
  }, []);

  return (
    <main className="mx-auto max-w-6xl p-8">
      <h1 className="text-2xl font-semibold">Sample book quote</h1>
      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <section aria-labelledby="job-heading">
          <h2 id="job-heading" className="text-xl font-semibold">
            Job data
          </h2>
          <h3 className="mt-4 font-semibold">Fabrics</h3>
          {response && (
            <p className="mt-2">
              {`${response.summary.distinctSwatches} of ${response.summary.bookCapacity} swatches`}
            </p>
          )}
        </section>

        <section aria-labelledby="quote-heading">
          <h2 id="quote-heading" className="text-xl font-semibold">
            Proposed quote
          </h2>
          {loadFailed ? (
            <p role="alert" className="mt-4">
              {loadFailedMessage}
            </p>
          ) : (
            response &&
            !response.valid && (
              <ul className="mt-4 list-disc pl-5">
                {response.issues.map((issue) => (
                  <li key={`${issue.field} ${issue.message}`}>
                    {issue.message}
                  </li>
                ))}
              </ul>
            )
          )}
        </section>
      </div>
    </main>
  );
}
