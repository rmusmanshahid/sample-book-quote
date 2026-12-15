import { data } from "@/data/loader";
import { calculateComplexity } from "./complexity";
import { exampleJob, jobWith } from "./test-jobs";

// One fabric for each handling rating.
const fabricRated = { easy: "plain-weave", moderate: "velvet", hard: "boucle" } as const;

const oneFabricJob = (rating: keyof typeof fabricRated, colours: number) =>
  jobWith([{ fabricId: fabricRated[rating], colours }]);

describe("calculateComplexity", () => {
  // Every cell of bandTable: 12 swatches is "few", 18 is "some", 30 is "many".
  it.each([
    [12, "easy", "low"],
    [12, "moderate", "low"],
    [12, "hard", "medium"],
    [18, "easy", "low"],
    [18, "moderate", "medium"],
    [18, "hard", "high"],
    [30, "easy", "medium"],
    [30, "moderate", "high"],
    [30, "hard", "high"],
  ] as const)("%i swatches rated %s give band %s", (colours, rating, band) => {
    expect(calculateComplexity(oneFabricJob(rating, colours), data)).toEqual({
      band,
      reason: `${colours} distinct swatches; hardest fabric rating: ${rating}`,
    });
  });

  // With a moderate fabric each group gives a different band from its neighbour.
  it.each([
    [12, "low"],
    [13, "medium"],
    [24, "medium"],
    [25, "high"],
  ] as const)("puts %i swatches in the right group", (colours, band) => {
    expect(calculateComplexity(oneFabricJob("moderate", colours), data).band).toBe(band);
  });

  it("takes the hardest rating wherever its fabric is on the job", () => {
    const hardInMiddle = jobWith([
      { fabricId: "plain-weave", colours: 4 },
      { fabricId: "boucle", colours: 4 },
      { fabricId: "velvet", colours: 4 },
    ]);
    expect(calculateComplexity(hardInMiddle, data)).toEqual({
      band: "medium",
      reason: "12 distinct swatches; hardest fabric rating: hard",
    });

    const moderateFirst = jobWith([
      { fabricId: "velvet", colours: 10 },
      { fabricId: "plain-weave", colours: 10 },
    ]);
    expect(calculateComplexity(moderateFirst, data)).toEqual({
      band: "medium",
      reason: "20 distinct swatches; hardest fabric rating: moderate",
    });
  });

  it("gives worked example 1 a medium band", () => {
    expect(calculateComplexity(exampleJob, data)).toEqual({
      band: "medium",
      reason: "18 distinct swatches; hardest fabric rating: moderate",
    });
  });
});
