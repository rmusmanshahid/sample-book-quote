import { data } from "@/data/loader";
import type { Job } from "./types";
import { ruleB1, ruleB2, ruleB3, ruleB4, ruleB5, ruleB6, ruleB7, ruleB8 } from "./rules";
import { exampleJob, testToday } from "./test-jobs";

const job = (changes: Partial<Job>): Job => ({ ...exampleJob, ...changes });

describe("B1 fabric lines", () => {
  it("passes a job whose lines all have a catalogue fabric", () => {
    expect(ruleB1(exampleJob, data)).toEqual([]);
  });

  it.each([[[]], [null]])("asks for a fabric when the lines are %p", (fabricLines) => {
    expect(ruleB1(job({ fabricLines }), data)).toEqual([
      { field: "fabricLines", rule: "B1", kind: "missing", message: "Add a fabric and its colours." },
    ]);
  });

  it("asks for a fabric on a line that has none", () => {
    const lines = [
      { fabricId: "velvet", colours: 8 },
      { fabricId: null, colours: 4 },
    ];
    expect(ruleB1(job({ fabricLines: lines }), data)).toEqual([
      { field: "fabricLines.1.fabricId", rule: "B1", kind: "missing", message: "Choose a fabric." },
    ]);
  });

  it("rejects a fabric id that is not in the catalogue", () => {
    expect(ruleB1(job({ fabricLines: [{ fabricId: "silk", colours: 4 }] }), data)).toEqual([
      { field: "fabricLines.0.fabricId", rule: "B1", kind: "invalid", message: "Choose a fabric from the list." },
    ]);
  });
});

describe("B2 repeated fabric", () => {
  const repeated = {
    rule: "B2",
    kind: "invalid",
    message: "This fabric is already on the job. Change its number of colours instead.",
  };

  it("passes when every fabric appears once", () => {
    expect(ruleB2(exampleJob, data)).toEqual([]);
  });

  it("flags the later line when a fabric repeats", () => {
    const lines = [
      { fabricId: "chenille", colours: 6 },
      { fabricId: "velvet", colours: 8 },
      { fabricId: "chenille", colours: 2 },
    ];
    expect(ruleB2(job({ fabricLines: lines }), data)).toEqual([
      { field: "fabricLines.2.fabricId", ...repeated },
    ]);
  });

  it("leaves a repeated unknown fabric, or repeated empty lines, to B1", () => {
    const lines = [
      { fabricId: "silk", colours: 2 },
      { fabricId: "silk", colours: 3 },
      { fabricId: null, colours: 1 },
      { fabricId: null, colours: 1 },
    ];
    expect(ruleB2(job({ fabricLines: lines }), data)).toEqual([]);
  });
});

describe("B3 colours", () => {
  it("passes a whole number of at least 1", () => {
    expect(ruleB3(job({ fabricLines: [{ fabricId: "velvet", colours: 1 }] }))).toEqual([]);
  });

  it("asks for the colours on the second of three lines at fabricLines.1.colours", () => {
    const lines = [
      { fabricId: "plain-weave", colours: 4 },
      { fabricId: "chenille", colours: null },
      { fabricId: "velvet", colours: 8 },
    ];
    expect(ruleB3(job({ fabricLines: lines }))).toEqual([
      { field: "fabricLines.1.colours", rule: "B3", kind: "missing", message: "Enter the number of colours." },
    ]);
  });

  it.each([0, 2.5, -3])("rejects %p colours", (colours) => {
    expect(ruleB3(job({ fabricLines: [{ fabricId: "velvet", colours }] }))).toEqual([
      {
        field: "fabricLines.0.colours",
        rule: "B3",
        kind: "invalid",
        message: "The number of colours must be a whole number of at least 1.",
      },
    ]);
  });
});

describe("B4 book capacity", () => {
  const withSwatches = (second: number) =>
    job({
      fabricLines: [
        { fabricId: "plain-weave", colours: 20 },
        { fabricId: "velvet", colours: second },
      ],
    });

  it("passes 40 swatches", () => {
    expect(ruleB4(withSwatches(20), data)).toEqual([]);
  });

  it("rejects 41 swatches", () => {
    expect(ruleB4(withSwatches(21), data)).toEqual([
      {
        field: "fabricLines",
        rule: "B4",
        kind: "invalid",
        message: "A book can hold at most 40 distinct swatches. This one has 41.",
      },
    ]);
  });

  it("takes the capacity from the rules data", () => {
    const smallerBooks = { ...data, rules: { ...data.rules, bookCapacity: 30 } };
    expect(ruleB4(withSwatches(11), smallerBooks)[0].message).toBe(
      "A book can hold at most 30 distinct swatches. This one has 31.",
    );
  });
});

describe("B5 number of books", () => {
  it("passes 1 book", () => {
    expect(ruleB5(job({ numberOfBooks: 1 }))).toEqual([]);
  });

  it("asks for the number of books when it is empty", () => {
    expect(ruleB5(job({ numberOfBooks: null }))).toEqual([
      { field: "numberOfBooks", rule: "B5", kind: "missing", message: "Enter the number of books." },
    ]);
  });

  it.each([0, 1.5, -2])("rejects %p books", (numberOfBooks) => {
    expect(ruleB5(job({ numberOfBooks }))).toEqual([
      {
        field: "numberOfBooks",
        rule: "B5",
        kind: "invalid",
        message: "The number of books must be a whole number of at least 1.",
      },
    ]);
  });
});

describe("B6 book size, cover type and edge finish", () => {
  it("passes catalogue choices", () => {
    expect(ruleB6(exampleJob, data)).toEqual([]);
  });

  it.each([
    ["bookSizeId", "Choose a book size."],
    ["coverTypeId", "Choose a cover type."],
    ["edgeFinishId", "Choose an edge finish."],
  ])("asks for %p when it is empty", (field, message) => {
    expect(ruleB6(job({ [field]: null }), data)).toEqual([
      { field, rule: "B6", kind: "missing", message },
    ]);
  });

  it.each([
    ["bookSizeId", "huge"],
    ["coverTypeId", "gold-leaf"],
    ["edgeFinishId", "frayed"],
  ])("rejects an unknown %p", (field, unknown) => {
    expect(ruleB6(job({ [field]: unknown }), data)).toEqual([
      { field, rule: "B6", kind: "invalid", message: "Choose an option from the list." },
    ]);
  });
});

describe("B7 date required", () => {
  const tooSoon = (earliest: string) => [
    {
      field: "dateRequired",
      rule: "B7",
      kind: "invalid",
      message: `Too soon. The earliest possible date is ${earliest}.`,
    },
  ];

  it("asks for the date when it is empty", () => {
    expect(ruleB7(job({ dateRequired: null }), data, testToday)).toEqual([
      { field: "dateRequired", rule: "B7", kind: "missing", message: "Enter the date required." },
    ]);
  });

  it.each(["next week", "2026-02-30", "22/12/2026"])("rejects %p as not a valid date", (dateRequired) => {
    expect(ruleB7(job({ dateRequired }), data, testToday)).toEqual([
      { field: "dateRequired", rule: "B7", kind: "invalid", message: "Enter a valid date." },
    ]);
  });

  it.each([
    ["2026-12-22", 7],
    ["2026-12-29", 14],
    ["2026-12-30", 15],
  ])("passes %p, %p days after today", (dateRequired) => {
    expect(ruleB7(job({ dateRequired }), data, testToday)).toEqual([]);
  });

  it.each([
    ["2026-12-21", 6],
    ["2026-12-18", 3],
    ["2026-12-15", 0],
    ["2026-12-01", -14],
  ])("rejects %p, %p days after today, and names the earliest date", (dateRequired) => {
    expect(ruleB7(job({ dateRequired }), data, testToday)).toEqual(tooSoon("22 Dec 2026"));
  });

  it("names an earliest date in the next year", () => {
    expect(ruleB7(job({ dateRequired: "2026-12-30" }), data, "2026-12-28")).toEqual(
      tooSoon("4 Jan 2027"),
    );
  });

  it("takes the minimum lead days from the rules data", () => {
    const longerLead = {
      ...data,
      rules: { ...data.rules, leadTimeDays: { ...data.rules.leadTimeDays, minimum: 10 } },
    };
    expect(ruleB7(job({ dateRequired: "2026-12-22" }), longerLead, testToday)).toEqual(
      tooSoon("25 Dec 2026"),
    );
  });
});

describe("B8 margin", () => {
  const outOfRange = [
    { field: "marginPercent", rule: "B8", kind: "invalid", message: "The margin must be between 20% and 50%." },
  ];
  const tooManyDecimals = [
    { field: "marginPercent", rule: "B8", kind: "invalid", message: "The margin can have at most one decimal place." },
  ];

  it("passes an empty margin, which means the default", () => {
    expect(ruleB8(job({ marginPercent: null }), data)).toEqual([]);
  });

  it.each([20, 50, 32.5])("passes %p", (marginPercent) => {
    expect(ruleB8(job({ marginPercent }), data)).toEqual([]);
  });

  it.each([19, 51, 50.1])("rejects %p as out of range", (marginPercent) => {
    expect(ruleB8(job({ marginPercent }), data)).toEqual(outOfRange);
  });

  it("rejects 32.25 for having two decimal places", () => {
    expect(ruleB8(job({ marginPercent: 32.25 }), data)).toEqual(tooManyDecimals);
  });

  it("gives 19.25 only the range message, the first row in the table", () => {
    expect(ruleB8(job({ marginPercent: 19.25 }), data)).toEqual(outOfRange);
  });

  it("takes the range from the rules data", () => {
    const widerRange = {
      ...data,
      rules: { ...data.rules, margin: { ...data.rules.margin, minPercent: 10, maxPercent: 60 } },
    };
    expect(ruleB8(job({ marginPercent: 15 }), widerRange)).toEqual([]);
    expect(ruleB8(job({ marginPercent: 61 }), widerRange)[0].message).toBe(
      "The margin must be between 10% and 60%.",
    );
  });
});
