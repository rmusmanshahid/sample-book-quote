import { data } from "@/data/loader";
import { quoteJob } from "./quoteJob";
import { emptyJob, jobWith } from "./test-jobs";

const today = "2026-12-15";

const b1NoLines = {
  field: "fabricLines",
  rule: "B1",
  kind: "missing",
  message: "Add a fabric and its colours.",
};

describe("quoteJob", () => {
  it("returns the summary 0 of 40 and the B1 issue for the empty job", () => {
    expect(quoteJob(emptyJob, data, today)).toEqual({
      valid: false,
      summary: { distinctSwatches: 0, bookCapacity: 40 },
      issues: [b1NoLines],
    });
  });

  it("treats null fabric lines as no lines", () => {
    const result = quoteJob(jobWith(null), data, today);
    expect(result.valid).toBe(false);
    expect(!result.valid && result.issues).toEqual([b1NoLines]);
  });

  it("raises no B1 issue once the job has a fabric line", () => {
    const result = quoteJob(
      jobWith([{ fabricId: "velvet", colours: 8 }]),
      data,
      today,
    );
    const issues = result.valid ? [] : result.issues;
    expect(issues.filter((issue) => issue.rule === "B1")).toEqual([]);
    expect(result.summary).toEqual({ distinctSwatches: 8, bookCapacity: 40 });
  });

  it("takes the book capacity from the rules data", () => {
    const smallerBooks = {
      ...data,
      rules: { ...data.rules, bookCapacity: 30 },
    };
    expect(quoteJob(emptyJob, smallerBooks, today).summary.bookCapacity).toBe(
      30,
    );
  });
});
