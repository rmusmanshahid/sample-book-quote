import type { Quote } from "@/contract/quote";
import { countDistinctSwatches } from "./swatches";
import type { Data, Job } from "./types";

type Complexity = Quote["complexity"];
type Handling = Data["catalogue"]["fabrics"][number]["handling"];

/** Easiest first: a later rating is harder than an earlier one. */
const handlingOrder: readonly Handling[] = ["easy", "moderate", "hard"];

/**
 * SPEC §6 Complexity: the swatch group for the number of distinct swatches, the
 * hardest handling rating among the job's fabrics, and the band from
 * `bandTable`. Called only for a job that passes every rule, so each fabric id
 * is in the catalogue.
 */
export function calculateComplexity(job: Job, data: Data): Complexity {
  const { catalogue, rules } = data;
  const count = countDistinctSwatches(job);

  // The groups are listed smallest first; the last has no maximum.
  const group = rules.complexity.swatchGroups.find(
    ({ max }) => max === null || count <= max,
  );
  if (!group) {
    throw new Error(`No swatch group for ${count} distinct swatches.`);
  }

  const ratings = (job.fabricLines ?? []).map(({ fabricId }) => {
    const fabric = catalogue.fabrics.find(({ id }) => id === fabricId);
    if (!fabric) {
      throw new Error(`Fabric "${fabricId}" is not in the catalogue.`);
    }
    return fabric.handling;
  });
  const hardest = ratings.reduce<Handling | undefined>(
    (harder, rating) =>
      harder === undefined || handlingOrder.indexOf(rating) > handlingOrder.indexOf(harder)
        ? rating
        : harder,
    undefined,
  );
  if (hardest === undefined) {
    throw new Error("The job has no fabrics.");
  }

  const band = rules.complexity.bandTable[group.id]?.[hardest];
  if (!band) {
    throw new Error(`No band for swatch group "${group.id}" and rating "${hardest}".`);
  }

  return {
    band,
    reason: `${count} distinct swatches; hardest fabric rating: ${hardest}`,
  };
}
