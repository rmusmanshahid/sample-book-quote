import { data } from "@/data/loader";
import { quoteJob } from "./quoteJob";
import { emptyJob, exampleJob, jobWith, testToday } from "./test-jobs";

const b1NoLines = {
  field: "fabricLines",
  rule: "B1",
  kind: "missing",
  message: "Add a fabric and its colours.",
};

describe("quoteJob", () => {
  it("returns the summary 0 of 40 and every issue for the empty job", () => {
    const result = quoteJob(emptyJob, data, testToday);
    expect(result.valid).toBe(false);
    expect(result.summary).toEqual({ distinctSwatches: 0, bookCapacity: 40 });
    expect(!result.valid && result.issues.map((issue) => issue.rule)).toEqual([
      "B1",
      "B6",
      "B6",
      "B6",
      "B5",
      "B7",
    ]);
  });

  it("treats null fabric lines as no lines", () => {
    const result = quoteJob(jobWith(null), data, testToday);
    expect(!result.valid && result.issues[0]).toEqual(b1NoLines);
  });

  it("returns the summary and the quote for a job with no issues", () => {
    expect(quoteJob(exampleJob, data, testToday)).toEqual({
      valid: true,
      summary: { distinctSwatches: 18, bookCapacity: 40 },
      quote: expect.objectContaining({ basePrice: 136645, total: 188439 }),
    });
  });

  it("uses the today it is given for the rush charge", () => {
    // Due 2026-12-30: 10 days after 2026-12-20, so worked example 2.
    const result = quoteJob(exampleJob, data, "2026-12-20");
    expect(result.valid && result.quote).toMatchObject({ rushCharge: 10149, total: 201632 });
  });

  it("uses the today it is given for the date rule", () => {
    const result = quoteJob(exampleJob, data, "2026-12-28");
    expect(!result.valid && result.issues.map((issue) => issue.message)).toEqual([
      "Too soon. The earliest possible date is 4 Jan 2027.",
    ]);
  });

  it("takes the book capacity from the rules data", () => {
    const smallerBooks = {
      ...data,
      rules: { ...data.rules, bookCapacity: 30 },
    };
    expect(quoteJob(emptyJob, smallerBooks, testToday).summary.bookCapacity).toBe(30);
  });
});
