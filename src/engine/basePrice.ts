import Decimal from "decimal.js";
import type { Quote } from "@/contract/quote";
import { calculateComplexity } from "./complexity";
import { daysBetween } from "./dates";
import { roundPence } from "./money";
import { countDistinctSwatches } from "./swatches";
import type { CalendarDate, Data, Job } from "./types";

/**
 * Steps 1 to 6 of SPEC §6, with the complexity they use, for `buildQuote` to
 * complete. Money in whole pence, time in minutes.
 */
export type CostBreakdown = Pick<
  Quote,
  | "complexity"
  | "materials"
  | "fabric"
  | "workerMinutes"
  | "workerCost"
  | "machineMinutes"
  | "machineCost"
  | "rushCharge"
  | "basePrice"
>;

type Step = Data["costingData"]["productionSteps"][number];
type Timed = { setup: Time; run: Time };
type Time = { workerMinutes: number; machineMinutes: number };

const MINUTES_PER_HOUR = 60;

/** Called only for a job that passes every rule, so no field it needs is null. */
function required<Value>(value: Value | null, field: string): Value {
  if (value === null) {
    throw new Error(`The job has no ${field}.`);
  }
  return value;
}

function byId<Option extends { id: string }>(options: Option[], id: string): Option {
  const option = options.find((candidate) => candidate.id === id);
  if (!option) {
    throw new Error(`"${id}" is not in the catalogue.`);
  }
  return option;
}

/** A step timed by itself, or by the edge finish or cover type on the job. */
function timesFor(step: Step, edgeFinish: Timed, coverType: Timed): Timed {
  switch (step.timeFrom) {
    case "step":
      return step;
    case "edgeFinish":
      return edgeFinish;
    case "coverType":
      return coverType;
  }
}

/**
 * SPEC §6 steps 1 to 6: materials, fabric, worker and machine time and cost,
 * rush charge and base price. All arithmetic in decimal.js; rounding only
 * through `roundPence`, and only where SPEC rounds.
 */
export function calculateBasePrice(job: Job, data: Data, today: CalendarDate): CostBreakdown {
  const { catalogue, costingData, rules } = data;
  const size = byId(catalogue.bookSizes, required(job.bookSizeId, "book size"));
  const cover = byId(catalogue.coverTypes, required(job.coverTypeId, "cover type"));
  const edge = byId(catalogue.edgeFinishes, required(job.edgeFinishId, "edge finish"));
  const lines = required(job.fabricLines, "fabric lines");
  const dateRequired = required(job.dateRequired, "date required");

  const complexity = calculateComplexity(job, data);
  const swatches = new Decimal(countDistinctSwatches(job));
  const books = new Decimal(required(job.numberOfBooks, "number of books"));
  const pieces = swatches.times(books);
  const runTimeIncrease = rules.complexity.runTimeIncreasePercent[complexity.band];
  const multiplier = new Decimal(1).plus(new Decimal(runTimeIncrease).dividedBy(100));

  // 1. Materials: whole pence already, so nothing to round.
  const materials = books
    .times(size.baseMaterialPence)
    .plus(books.times(cover.materialPence))
    .plus(pieces.times(costingData.labelPencePerSwatch));

  // 2. Fabric: rounded once, on the sum over the lines.
  const fabric = roundPence(
    lines.reduce((sum, line) => {
      const fabricOption = byId(catalogue.fabrics, required(line.fabricId, "fabric"));
      return sum.plus(
        new Decimal(required(line.colours, "colours"))
          .times(books)
          .times(size.fabricPerSwatchMetres)
          .times(fabricOption.costPerMetrePence),
      );
    }, new Decimal(0)),
  );

  // 3. Time: setup counted once, run time per unit and raised by the band.
  let workerMinutes = new Decimal(0);
  let machineMinutes = new Decimal(0);
  for (const step of costingData.productionSteps) {
    const { setup, run } = timesFor(step, edge, cover);
    const units = step.per === "swatch" ? pieces : books;
    workerMinutes = workerMinutes
      .plus(setup.workerMinutes)
      .plus(new Decimal(run.workerMinutes).times(units).times(multiplier));
    machineMinutes = machineMinutes
      .plus(setup.machineMinutes)
      .plus(new Decimal(run.machineMinutes).times(units).times(multiplier));
  }

  // 4. Cost of time. Multiplied before dividing by 60, so an exact half penny
  // stays exact instead of becoming a repeating decimal.
  const workerCost = roundPence(
    workerMinutes.times(costingData.rates.workerPencePerHour).dividedBy(MINUTES_PER_HOUR),
  );
  const machineCost = roundPence(
    machineMinutes.times(costingData.rates.machinePencePerHour).dividedBy(MINUTES_PER_HOUR),
  );

  // 5. Rush charge, from the rounded worker cost.
  const days = daysBetween(today, dateRequired);
  const isRush = rules.leadTimeDays.minimum <= days && days < rules.leadTimeDays.standard;
  const rushCharge = isRush
    ? roundPence(workerCost.times(rules.rushPercentOfWorkerCost).dividedBy(100))
    : new Decimal(0);

  // 6. Base price, from the rounded amounts.
  const basePrice = materials.plus(fabric).plus(workerCost).plus(machineCost).plus(rushCharge);

  return {
    complexity,
    materials: materials.toNumber(),
    fabric: fabric.toNumber(),
    workerMinutes: workerMinutes.toNumber(),
    workerCost: workerCost.toNumber(),
    machineMinutes: machineMinutes.toNumber(),
    machineCost: machineCost.toNumber(),
    rushCharge: rushCharge.toNumber(),
    basePrice: basePrice.toNumber(),
  };
}
