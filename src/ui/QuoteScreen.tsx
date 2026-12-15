"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CatalogueResponse } from "@/contract/catalogue";
import type { QuoteRequest, QuoteResponse } from "@/contract/quote";
import { fetchCatalogue, requestQuote } from "./api";
import { openingValues, toRequest } from "./formValues";
import { JobForm } from "./JobForm";

const loadFailedMessage = "The quote could not be loaded. Refresh the page to try again.";

/** How long the screen waits after a change before sending the job (SPEC §7). */
export const SEND_DELAY_MS = 250;

/**
 * The single screen (SPEC §7). It shows only what the two APIs return: no
 * rule checking and no price arithmetic happen here.
 */
export function QuoteScreen() {
  const [catalogue, setCatalogue] = useState<CatalogueResponse | null>(null);
  const [response, setResponse] = useState<QuoteResponse | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  // Each request gets the next number; only the latest one's answer is used.
  const latestRequest = useRef(0);
  const sendTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const send = useCallback(async (job: QuoteRequest) => {
    const request = ++latestRequest.current;
    try {
      const quote = await requestQuote(job);
      if (request !== latestRequest.current) return;
      setResponse(quote);
      setLoadFailed(false);
    } catch {
      if (request !== latestRequest.current) return;
      setResponse(null);
      setLoadFailed(true);
    }
  }, []);

  const sendSoon = useCallback(
    (job: QuoteRequest) => {
      clearTimeout(sendTimer.current);
      sendTimer.current = setTimeout(() => send(job), SEND_DELAY_MS);
    },
    [send],
  );

  useEffect(() => {
    let current = true;
    fetchCatalogue().then(
      (loaded) => {
        if (!current) return;
        setCatalogue(loaded);
        send(toRequest(openingValues));
      },
      () => {
        if (current) setLoadFailed(true);
      },
    );
    return () => {
      current = false;
      clearTimeout(sendTimer.current);
      // Any answer still on its way is now out of date.
      latestRequest.current += 1;
    };
  }, [send]);

  return (
    <main className="mx-auto w-full max-w-6xl p-6 md:p-8">
      <h1 className="text-xl font-semibold">Sample book quote</h1>
      <div className="mt-6 grid items-start gap-8 md:grid-cols-[1.35fr_1fr]">
        <section aria-labelledby="job-heading">
          <h2 id="job-heading" className="mb-4 text-lg font-semibold">
            Job data
          </h2>
          {catalogue && (
            <JobForm
              catalogue={catalogue}
              summary={response?.summary ?? null}
              onJobChange={sendSoon}
            />
          )}
        </section>

        <section
          aria-labelledby="quote-heading"
          className="rounded-xl border border-neutral-200 bg-neutral-50 p-5"
        >
          <h2 id="quote-heading" className="mb-3 text-lg font-semibold">
            Proposed quote
          </h2>
          {loadFailed ? (
            <p role="alert">{loadFailedMessage}</p>
          ) : (
            response &&
            !response.valid && (
              <ul className="list-disc space-y-1 pl-5 text-sm text-neutral-700">
                {response.issues.map((issue) => (
                  <li key={`${issue.field} ${issue.message}`}>{issue.message}</li>
                ))}
              </ul>
            )
          )}
        </section>
      </div>
    </main>
  );
}
