import { countDistinctSwatches } from "./swatches";
import { jobWith } from "./test-jobs";

describe("countDistinctSwatches", () => {
  it("adds the colours on valid lines", () => {
    const job = jobWith([
      { fabricId: "plain-weave", colours: 4 },
      { fabricId: "chenille", colours: 6 },
      { fabricId: "velvet", colours: 8 },
    ]);
    expect(countDistinctSwatches(job)).toBe(18);
  });

  it.each([null, 0, 2.5, -3])(
    "counts a line with colours %p as zero",
    (colours) => {
      const job = jobWith([
        { fabricId: "plain-weave", colours: 4 },
        { fabricId: "velvet", colours },
      ]);
      expect(countDistinctSwatches(job)).toBe(4);
    },
  );

  it("counts zero when there are no lines", () => {
    expect(countDistinctSwatches(jobWith([]))).toBe(0);
    expect(countDistinctSwatches(jobWith(null))).toBe(0);
  });
});
