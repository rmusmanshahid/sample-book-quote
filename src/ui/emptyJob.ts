import type { QuoteRequest } from "@/contract/quote";

/** The job before anything is entered, in the SPEC §5 request shape. */
export const emptyJob: QuoteRequest = {
  fabricLines: [],
  bookSizeId: null,
  coverTypeId: null,
  edgeFinishId: null,
  numberOfBooks: null,
  dateRequired: null,
  notes: null,
  marginPercent: null,
};
