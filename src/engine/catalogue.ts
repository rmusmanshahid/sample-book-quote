import type { CatalogueResponse } from "@/contract/catalogue";
import type { Data } from "./types";

/**
 * The choices the screen shows (SPEC §5). Each field is copied by name, so a
 * cost, time, rate or handling rating in the data is never passed on.
 */
export function buildCatalogue(data: Data): CatalogueResponse {
  const { catalogue, rules } = data;
  const option = ({ id, name }: { id: string; name: string }) => ({ id, name });
  return {
    fabrics: catalogue.fabrics.map(option),
    bookSizes: catalogue.bookSizes.map(({ id, name, swatchSize }) => ({
      id,
      name,
      swatchSize,
    })),
    coverTypes: catalogue.coverTypes.map(option),
    edgeFinishes: catalogue.edgeFinishes.map(option),
    margin: {
      defaultPercent: rules.margin.defaultPercent,
      minPercent: rules.margin.minPercent,
      maxPercent: rules.margin.maxPercent,
    },
    minimumLeadDays: rules.leadTimeDays.minimum,
  };
}
