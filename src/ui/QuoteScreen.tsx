"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CatalogueResponse } from "@/contract/catalogue";
import type { QuoteRequest, QuoteResponse } from "@/contract/quote";
import { fetchCatalogue, requestQuote } from "./api";
import { numberOrNull, openingValues, toRequest, withMargin } from "./formValues";
import { IssueList } from "./IssueList";
import { JobForm } from "./JobForm";
import { MarginField } from "./MarginField";
import { QuoteBreakdown, QuoteTotals, pounds } from "./QuotePanel";

const loadFailedMessage = "The quote could not be loaded. Refresh the page to try again.";

/** How long the screen waits after a change before sending the job (SPEC §7). */
export const SEND_DELAY_MS = 250;

/** The longer wait after a change to the margin box, where a part-typed margin is usually below the minimum. */
export const MARGIN_SEND_DELAY_MS = 600;

/**
 * The single screen (SPEC §7). It shows only what the two APIs return: no
 * rule checking and no price arithmetic happen here.
 */
export function QuoteScreen() {
  const [catalogue, setCatalogue] = useState<CatalogueResponse | null>(null);
  // The latest answer, with the job it answers.
  const [answer, setAnswer] = useState<{ job: QuoteRequest; response: QuoteResponse } | null>(null);
  const response = answer?.response ?? null;
  const [loadFailed, setLoadFailed] = useState(false);
  // Each request gets the next number; only the latest one's answer is used.
  const latestRequest = useRef(0);
  const sendTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // The margin box sits in the quote area, apart from the job form. The latest
  // job from the form and the box's text are kept here and sent together.
  const [margin, setMargin] = useState("");
  const [marginUsed, setMarginUsed] = useState(false);
  const marginText = useRef("");
  const formJob = useRef<QuoteRequest>(toRequest(openingValues));

  const send = useCallback(async (job: QuoteRequest) => {
    const request = ++latestRequest.current;
    try {
      const quote = await requestQuote(job);
      if (request !== latestRequest.current) return;
      setAnswer({ job, response: quote });
      setLoadFailed(false);
    } catch {
      if (request !== latestRequest.current) return;
      setAnswer(null);
      setLoadFailed(true);
    }
  }, []);

  const sendSoon = useCallback(
    (job: QuoteRequest, delay: number = SEND_DELAY_MS) => {
      clearTimeout(sendTimer.current);
      sendTimer.current = setTimeout(() => send(withMargin(job, marginText.current)), delay);
    },
    [send],
  );

  const onJobChange = useCallback(
    (job: QuoteRequest) => {
      formJob.current = job;
      sendSoon(job);
    },
    [sendSoon],
  );

  // "Clear job" puts the margin back to the default too; the form's reset then sends the job.
  const onClear = useCallback(() => {
    if (!catalogue) return;
    marginText.current = String(catalogue.margin.defaultPercent);
    setMargin(marginText.current);
    setMarginUsed(false);
  }, [catalogue]);

  useEffect(() => {
    let current = true;
    fetchCatalogue().then(
      (loaded) => {
        if (!current) return;
        setCatalogue(loaded);
        marginText.current = String(loaded.margin.defaultPercent);
        setMargin(marginText.current);
        send(withMargin(toRequest(openingValues), marginText.current));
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

  const onMarginChange = useCallback(
    (text: string) => {
      marginText.current = text;
      setMargin(text);
      setMarginUsed(true);
      sendSoon(formJob.current, MARGIN_SEND_DELAY_MS);
    },
    [sendSoon],
  );

  // Like the form's fields: the message shows once the box is used, and only
  // while the latest answer is for the margin now in the box.
  const marginError =
    marginUsed && answer && !answer.response.valid && answer.job.marginPercent === numberOrNull(margin)
      ? answer.response.issues.find((issue) => issue.field === "marginPercent")?.message
      : undefined;

  const quote = !loadFailed && response?.valid ? response.quote : null;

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
              issues={response && !response.valid ? response.issues : []}
              answeredJob={answer?.job ?? null}
              onJobChange={onJobChange}
              onClear={onClear}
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
          {/* Three fixed slots, so the margin box is never rebuilt and keeps focus. */}
          <div className="space-y-3 text-sm">
            {loadFailed ? (
              <p role="alert">{loadFailedMessage}</p>
            ) : response && !response.valid ? (
              <IssueList issues={response.issues} />
            ) : (
              quote && <QuoteBreakdown quote={quote} />
            )}
            {catalogue && (
              <MarginField
                range={catalogue.margin}
                value={margin}
                onChange={onMarginChange}
                onBlur={() => setMarginUsed(true)}
                error={marginError}
                amount={quote ? pounds(quote.margin) : undefined}
              />
            )}
            {quote && <QuoteTotals quote={quote} />}
          </div>
        </section>
      </div>
    </main>
  );
}
