import { parseQuoteRequest } from "./request-schema";

describe("parseQuoteRequest", () => {
  it("turns an empty string into null in every text field", () => {
    expect(
      parseQuoteRequest({
        fabricLines: [{ fabricId: "", colours: 3 }],
        bookSizeId: "",
        coverTypeId: "",
        edgeFinishId: "",
        numberOfBooks: null,
        dateRequired: "",
        notes: "",
        marginPercent: null,
      }),
    ).toEqual({
      ok: true,
      job: {
        fabricLines: [{ fabricId: null, colours: 3 }],
        bookSizeId: null,
        coverTypeId: null,
        edgeFinishId: null,
        numberOfBooks: null,
        dateRequired: null,
        notes: null,
        marginPercent: null,
      },
    });
  });

  it("keeps other text exactly as sent", () => {
    const job = {
      fabricLines: [{ fabricId: "velvet", colours: 8 }],
      bookSizeId: "medium",
      coverTypeId: " ",
      edgeFinishId: "pinked",
      numberOfBooks: 100,
      dateRequired: "next week",
      notes: "Rush if possible",
      marginPercent: 30,
    };
    expect(parseQuoteRequest(job)).toEqual({ ok: true, job });
  });
});
