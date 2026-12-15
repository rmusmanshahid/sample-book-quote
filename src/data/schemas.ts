import { z } from "zod";

// SPEC §4: money in whole pence, time in minutes, percentages as whole numbers.

export const handlingRatings = ["easy", "moderate", "hard"] as const;
export const complexityBands = ["low", "medium", "high"] as const;

const id = z.string().min(1);
const name = z.string().min(1);
const pence = z.int().nonnegative();
const percent = z.int().nonnegative();
const minutes = z.number().nonnegative();
const handling = z.enum(handlingRatings);
const band = z.enum(complexityBands);

const time = z.object({ workerMinutes: minutes, machineMinutes: minutes });
const setupAndRun = { setup: time, run: time };

/** A list whose items each have an id, with no id repeated. */
function uniqueIds<Item extends z.ZodType<{ id: string }>>(item: Item) {
  return z.array(item).superRefine((items, ctx) => {
    const seen = new Set<string>();
    items.forEach((entry, index) => {
      if (seen.has(entry.id)) {
        ctx.addIssue({
          code: "custom",
          message: `repeated id "${entry.id}"`,
          path: [index, "id"],
        });
      }
      seen.add(entry.id);
    });
  });
}

export const catalogueSchema = z.object({
  fabrics: uniqueIds(
    z.object({ id, name, handling, costPerMetrePence: pence }),
  ),
  bookSizes: uniqueIds(
    z.object({
      id,
      name,
      swatchSize: z.string().min(1),
      baseMaterialPence: pence,
      fabricPerSwatchMetres: z.number().nonnegative(),
      booksPerCarton: z.int().positive(),
    }),
  ),
  coverTypes: uniqueIds(
    z.object({ id, name, materialPence: pence, ...setupAndRun }),
  ),
  edgeFinishes: uniqueIds(z.object({ id, name, ...setupAndRun })),
});

// A step timed by itself carries its own setup and run times; the other two
// take them from the edge finish or cover type chosen on the job.
const stepBase = { id, name, per: z.enum(["swatch", "book"]) };
const productionStep = z.discriminatedUnion("timeFrom", [
  z.object({ ...stepBase, timeFrom: z.literal("step"), ...setupAndRun }),
  z.object({ ...stepBase, timeFrom: z.literal("edgeFinish") }),
  z.object({ ...stepBase, timeFrom: z.literal("coverType") }),
]);

export const costingDataSchema = z.object({
  rates: z.object({ workerPencePerHour: pence, machinePencePerHour: pence }),
  labelPencePerSwatch: pence,
  cartonPence: pence,
  productionSteps: uniqueIds(productionStep),
});

export const rulesSchema = z.object({
  bookCapacity: z.int().positive(),
  leadTimeDays: z.object({
    minimum: z.int().nonnegative(),
    standard: z.int().nonnegative(),
  }),
  rushPercentOfWorkerCost: percent,
  margin: z.object({
    defaultPercent: percent,
    minPercent: percent,
    maxPercent: percent,
  }),
  complexity: z
    .object({
      swatchGroups: uniqueIds(
        z.object({ id, max: z.int().positive().nullable() }),
      ),
      bandTable: z.record(z.string(), z.partialRecord(handling, band)),
      runTimeIncreasePercent: z.record(band, percent),
    })
    // Every swatch group has a row, and every row has every handling rating.
    .superRefine((complexity, ctx) => {
      for (const group of complexity.swatchGroups) {
        const row = complexity.bandTable[group.id];
        if (!row) {
          ctx.addIssue({
            code: "custom",
            message: `no row for swatch group "${group.id}"`,
            path: ["bandTable", group.id],
          });
          continue;
        }
        for (const rating of handlingRatings) {
          if (!row[rating]) {
            ctx.addIssue({
              code: "custom",
              message: `no band for handling rating "${rating}"`,
              path: ["bandTable", group.id, rating],
            });
          }
        }
      }
    }),
});

export type Catalogue = z.infer<typeof catalogueSchema>;
export type CostingData = z.infer<typeof costingDataSchema>;
export type Rules = z.infer<typeof rulesSchema>;
