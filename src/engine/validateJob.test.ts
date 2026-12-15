import { data } from "@/data/loader";
import type { Job } from "./types";
import { emptyJob, exampleJob, testToday } from "./test-jobs";
import { validateJob } from "./validateJob";

const job = (changes: Partial<Job>): Job => ({ ...exampleJob, ...changes });

describe("validateJob", () => {
  it("returns no issues for worked example 1", () => {
    expect(validateJob(exampleJob, data, testToday)).toEqual([]);
  });

  // One broken entry per rule: removing a rule from validateJob fails its case.
  it.each<[string, Partial<Job>, string]>([
    ["B1", { fabricLines: [] }, "fabricLines"],
    [
      "B2",
      {
        fabricLines: [
          { fabricId: "velvet", colours: 4 },
          { fabricId: "velvet", colours: 2 },
        ],
      },
      "fabricLines.1.fabricId",
    ],
    ["B3", { fabricLines: [{ fabricId: "velvet", colours: null }] }, "fabricLines.0.colours"],
    ["B4", { fabricLines: [{ fabricId: "velvet", colours: 41 }] }, "fabricLines"],
    ["B5", { numberOfBooks: 0 }, "numberOfBooks"],
    ["B6", { coverTypeId: null }, "coverTypeId"],
    ["B7", { dateRequired: "2026-12-21" }, "dateRequired"],
    ["B8", { marginPercent: 51 }, "marginPercent"],
  ])("runs %s", (rule, changes, field) => {
    const issues = validateJob(job(changes), data, testToday);
    expect(issues.map((issue) => [issue.rule, issue.field])).toEqual([[rule, field]]);
  });

  it("lists every issue of the empty job in the order of the form", () => {
    expect(validateJob(emptyJob, data, testToday).map((issue) => issue.message)).toEqual([
      "Add a fabric and its colours.",
      "Choose a book size.",
      "Choose a cover type.",
      "Choose an edge finish.",
      "Enter the number of books.",
      "Enter the date required.",
    ]);
  });

  it("gives a field at most one issue", () => {
    const issues = validateJob(
      job({
        fabricLines: [
          { fabricId: "silk", colours: 2 },
          { fabricId: "silk", colours: 3 },
        ],
        marginPercent: 19.25,
      }),
      data,
      testToday,
    );
    expect(issues.map((issue) => [issue.field, issue.message])).toEqual([
      ["fabricLines.0.fabricId", "Choose a fabric from the list."],
      ["fabricLines.1.fabricId", "Choose a fabric from the list."],
      ["marginPercent", "The margin must be between 20% and 50%."],
    ]);
  });
});
