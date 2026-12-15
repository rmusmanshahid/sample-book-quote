// GET /api/catalogue response (SPEC §5). Types only.
// Display fields only: never a cost, time, rate or handling rating.

export type CatalogueOption = {
  id: string;
  name: string;
};

export type CatalogueResponse = {
  fabrics: CatalogueOption[];
  bookSizes: (CatalogueOption & { swatchSize: string })[];
  coverTypes: CatalogueOption[];
  edgeFinishes: CatalogueOption[];
  margin: { defaultPercent: number; minPercent: number; maxPercent: number };
  minimumLeadDays: number;
};
