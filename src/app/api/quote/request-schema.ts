import { z } from "zod";
import type { QuoteRequest } from "@/contract/quote";

// SPEC §5: any field may be null, because the screen sends the job on every
// change. Every field must still be present. Values are judged by the rules in
// the engine, so a badly written date passes here and is reported by B7.

/** Text, where an empty string means nothing entered and becomes null. */
const text = z
  .string()
  .nullable()
  .transform((value) => (value === "" ? null : value));

const quoteRequestSchema = z.object({
  fabricLines: z
    .array(
      z.object({
        fabricId: text,
        colours: z.number().nullable(),
      }),
    )
    .nullable(),
  bookSizeId: text,
  coverTypeId: text,
  edgeFinishId: text,
  numberOfBooks: z.number().nullable(),
  dateRequired: text,
  notes: text,
  marginPercent: z.number().nullable(),
}) satisfies z.ZodType<QuoteRequest>;

export type ParsedRequest =
  | { ok: true; job: QuoteRequest }
  | { ok: false; error: string };

/** Checks the shape of a parsed JSON body. */
export function parseQuoteRequest(body: unknown): ParsedRequest {
  const result = quoteRequestSchema.safeParse(body);
  if (result.success) {
    return { ok: true, job: result.data };
  }
  const problems = result.error.issues.map(
    (issue) => `${issue.path.join(".") || "body"}: ${issue.message}`,
  );
  return {
    ok: false,
    error: `The request has fields of the wrong type. ${problems.join("; ")}`,
  };
}
