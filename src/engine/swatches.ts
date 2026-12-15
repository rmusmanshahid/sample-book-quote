import Decimal from "decimal.js";
import type { Job } from "./types";

/**
 * SPEC §6: the sum of colours over all fabric lines. A line whose colours value
 * is missing or not a whole number of at least 1 counts as zero.
 */
export function countDistinctSwatches(job: Job): number {
  const lines = job.fabricLines ?? [];
  return lines
    .reduce((sum, line) => {
      const colours = line.colours;
      const counts =
        typeof colours === "number" && Number.isInteger(colours) && colours >= 1;
      return counts ? sum.plus(colours) : sum;
    }, new Decimal(0))
    .toNumber();
}
