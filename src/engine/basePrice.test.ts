import { data } from "@/data/loader";
import { calculateBasePrice } from "./basePrice";
import { exampleJob, testToday } from "./test-jobs";
import type { Data, Job } from "./types";

// testToday is 2026-12-15; exampleJob is due on 2026-12-30, 15 days later.
const job = (changes: Partial<Job>): Job => ({ ...exampleJob, ...changes });
const price = (changes: Partial<Job>, withData: Data = data) =>
  calculateBasePrice(job(changes), withData, testToday);

describe("calculateBasePrice", () => {
  it("gives every value of worked example 1 up to the base price", () => {
    expect(calculateBasePrice(exampleJob, data, testToday)).toEqual({
      complexity: {
        band: "medium",
        reason: "18 distinct swatches; hardest fabric rating: moderate",
      },
      materials: 43000,
      fabric: 0,
      workerMinutes: 1691.5,
      workerCost: 50745,
      machineMinutes: 858,
      machineCost: 42900,
      rushCharge: 0,
      basePrice: 136645,
    });
  });

  it("gives the rush charge and base price of worked example 2", () => {
    expect(price({ dateRequired: "2026-12-25" })).toMatchObject({
      workerCost: 50745,
      rushCharge: 10149,
      basePrice: 146794,
    });
  });

  it.each([
    [7, "2026-12-22", 10149],
    [14, "2026-12-29", 10149],
    [15, "2026-12-30", 0],
  ])("a date %i days away (%s) gives a rush charge of %i", (_days, dateRequired, rushCharge) => {
    expect(price({ dateRequired }).rushCharge).toBe(rushCharge);
  });

  it("adds no edge finishing time and no setup for a straight cut", () => {
    // Worked example 1 less pinked's 10 + 207 worker and 10 + 414 machine minutes.
    expect(price({ edgeFinishId: "straight-cut" })).toMatchObject({
      workerMinutes: 1474.5,
      machineMinutes: 434,
    });
  });

  // 18 swatches of one fabric: easy is low (run time × 1), moderate is medium
  // (× 1.15), hard is high (× 1.3). Setup stays 70 worker and 30 machine minutes.
  it.each([
    ["plain-weave", "low", 1480, 750],
    ["velvet", "medium", 1691.5, 858],
    ["boucle", "high", 1903, 966],
  ])(
    "raises only the run time for %s (band %s)",
    (fabricId, band, workerMinutes, machineMinutes) => {
      expect(price({ fabricLines: [{ fabricId, colours: 18 }] })).toMatchObject({
        complexity: { band },
        workerMinutes,
        machineMinutes,
      });
    },
  );

  it("charges fabric by the metre, rounding the sum over the lines once", () => {
    // Every fabric in the data costs 0, so this copy gives two of them a price.
    const costed: Data = {
      ...data,
      catalogue: {
        ...data.catalogue,
        fabrics: data.catalogue.fabrics.map((fabric) =>
          fabric.id === "chenille" || fabric.id === "velvet"
            ? { ...fabric, costPerMetrePence: 1001 }
            : fabric,
        ),
      },
    };
    // 3 books of 15 × 15 cm (0.02 m a swatch): chenille 6 × 3 × 0.02 × 1001 =
    // 360.36 and velvet 8 × 3 × 0.02 × 1001 = 480.48, so 840.84 rounds to 841.
    const free = price({ numberOfBooks: 3 });
    const charged = price({ numberOfBooks: 3 }, costed);
    expect(charged.fabric).toBe(841);
    expect(charged.basePrice - free.basePrice).toBe(841);
  });
});
