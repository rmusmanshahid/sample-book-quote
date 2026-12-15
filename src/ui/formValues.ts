import type { QuoteRequest } from "@/contract/quote";

/** One fabric line as the form holds it: the text in each box. */
export type FabricLineValues = { fabricId: string; colours: string };

/** The form as React Hook Form holds it. A radio group is null until chosen. */
export type FormValues = {
  fabricLines: FabricLineValues[];
  bookSizeId: string | null;
  coverTypeId: string | null;
  edgeFinishId: string | null;
  numberOfBooks: string;
  dateRequired: string;
  notes: string;
};

export const emptyLine: FabricLineValues = { fabricId: "", colours: "" };

/** The form when the page opens and after "Clear job": one empty fabric line. */
export const openingValues: FormValues = {
  fabricLines: [emptyLine],
  bookSizeId: null,
  coverTypeId: null,
  edgeFinishId: null,
  numberOfBooks: "",
  dateRequired: "",
  notes: "",
};

// These only change the form's text into the request shape (SPEC §5). Whether
// a value is allowed is for the API to say.
const textOrNull = (value: string | null) => (value === null || value === "" ? null : value);

/** A number box's text as a number; null when empty or not a number. */
export function numberOrNull(value: string): number | null {
  if (value.trim() === "") return null;
  const number = Number(value);
  return Number.isNaN(number) ? null : number;
}

/** The job in the SPEC §5 request shape. Anything empty is sent as null. */
export function toRequest(values: FormValues): QuoteRequest {
  return {
    fabricLines: values.fabricLines.map((line) => ({
      fabricId: textOrNull(line.fabricId),
      colours: numberOrNull(line.colours),
    })),
    bookSizeId: textOrNull(values.bookSizeId),
    coverTypeId: textOrNull(values.coverTypeId),
    edgeFinishId: textOrNull(values.edgeFinishId),
    numberOfBooks: numberOrNull(values.numberOfBooks),
    dateRequired: textOrNull(values.dateRequired),
    notes: textOrNull(values.notes),
    // The margin box is in the quote area, not the form: withMargin adds it.
    marginPercent: null,
  };
}

/** The job with the margin box's text as `marginPercent`; an empty box sends null, the default. */
export function withMargin(job: QuoteRequest, marginText: string): QuoteRequest {
  return { ...job, marginPercent: numberOrNull(marginText) };
}
