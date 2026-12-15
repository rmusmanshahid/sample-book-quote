// POST /api/quote request and response (SPEC §5). Types only.

export type FabricLine = {
  fabricId: string | null;
  colours: number | null;
};

/** The job as the screen sends it. Any field may be null while it is being entered. */
export type QuoteRequest = {
  fabricLines: FabricLine[] | null;
  bookSizeId: string | null;
  coverTypeId: string | null;
  edgeFinishId: string | null;
  numberOfBooks: number | null;
  /** A calendar date, "YYYY-MM-DD". */
  dateRequired: string | null;
  /** Accepted and ignored. */
  notes: string | null;
  /** Null means the default margin. */
  marginPercent: number | null;
};

export type RuleId = "B1" | "B2" | "B3" | "B4" | "B5" | "B6" | "B7" | "B8";

export type Issue = {
  /** A path in React Hook Form's format, e.g. "fabricLines.1.colours". */
  field: string;
  rule: RuleId;
  kind: "missing" | "invalid";
  message: string;
};

export type Summary = {
  distinctSwatches: number;
  bookCapacity: number;
};

export type ComplexityBand = "low" | "medium" | "high";

/** Money in whole pence, time in minutes. */
export type Quote = {
  complexity: { band: ComplexityBand; reason: string };
  materials: number;
  fabric: number;
  workerMinutes: number;
  workerCost: number;
  machineMinutes: number;
  machineCost: number;
  rushCharge: number;
  basePrice: number;
  marginPercent: number;
  margin: number;
  price: number;
  pricePerBook: number;
  cartons: number;
  shipping: number;
  total: number;
};

export type InvalidQuoteResponse = {
  valid: false;
  summary: Summary;
  issues: Issue[];
};

export type ValidQuoteResponse = {
  valid: true;
  summary: Summary;
  /** Optional until S3.3 adds the quote to the engine. */
  quote?: Quote;
};

export type QuoteResponse = InvalidQuoteResponse | ValidQuoteResponse;
