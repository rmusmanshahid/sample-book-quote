import { emptyJob, exampleJob } from "@/engine/test-jobs";
import { POST } from "./route";

// Today is fixed, so the date rule gives the same answer on any day.
jest.mock("./today", () => ({ londonToday: () => "2026-12-15" }));

function postBody(body: string) {
  return POST(
    new Request("http://localhost/api/quote", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
    }),
  );
}

const postJob = (job: unknown) => postBody(JSON.stringify(job));

describe("POST /api/quote", () => {
  it("returns the summary and every issue for the empty job", async () => {
    const response = await postJob(emptyJob);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      valid: false,
      summary: { distinctSwatches: 0, bookCapacity: 40 },
      issues: [
        { field: "fabricLines", rule: "B1", kind: "missing", message: "Add a fabric and its colours." },
        { field: "bookSizeId", rule: "B6", kind: "missing", message: "Choose a book size." },
        { field: "coverTypeId", rule: "B6", kind: "missing", message: "Choose a cover type." },
        { field: "edgeFinishId", rule: "B6", kind: "missing", message: "Choose an edge finish." },
        { field: "numberOfBooks", rule: "B5", kind: "missing", message: "Enter the number of books." },
        { field: "dateRequired", rule: "B7", kind: "missing", message: "Enter the date required." },
      ],
    });
  });

  it("returns the valid shape with the summary and the quote for worked example 1", async () => {
    const response = await postJob(exampleJob);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      valid: true,
      summary: { distinctSwatches: 18, bookCapacity: 40 },
      quote: {
        complexity: { band: "medium", reason: "18 distinct swatches; hardest fabric rating: moderate" },
        materials: 43000,
        fabric: 0,
        workerMinutes: 1691.5,
        workerCost: 50745,
        machineMinutes: 858,
        machineCost: 42900,
        rushCharge: 0,
        basePrice: 136645,
        marginPercent: 30,
        margin: 40994,
        price: 177639,
        pricePerBook: 1776,
        cartons: 9,
        shipping: 10800,
        total: 188439,
      },
    });
  });

  it("checks the date required against today", async () => {
    const response = await postJob({ ...exampleJob, dateRequired: "2026-12-18" });
    expect((await response.json()).issues).toEqual([
      {
        field: "dateRequired",
        rule: "B7",
        kind: "invalid",
        message: "Too soon. The earliest possible date is 22 Dec 2026.",
      },
    ]);
  });

  it("accepts null in every field", async () => {
    const response = await postJob({ ...emptyJob, fabricLines: null });
    expect(response.status).toBe(200);
  });

  it("passes a badly written date on to the rules instead of rejecting it", async () => {
    const response = await postJob({ ...exampleJob, dateRequired: "next week" });
    expect(response.status).toBe(200);
    expect((await response.json()).issues).toEqual([
      { field: "dateRequired", rule: "B7", kind: "invalid", message: "Enter a valid date." },
    ]);
  });

  it("returns 400 for a body that is not JSON", async () => {
    const response = await postBody("{ not json");
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "The request body is not valid JSON.",
    });
  });

  it("returns 400 for a field of the wrong type", async () => {
    const response = await postJob({
      ...emptyJob,
      fabricLines: [{ fabricId: "velvet", colours: "eight" }],
    });
    expect(response.status).toBe(400);
    expect((await response.json()).error).toMatch(/fabricLines\.0\.colours/);
  });

  it("returns 400 when a field is left out", async () => {
    const job: Record<string, unknown> = { ...emptyJob };
    delete job.bookSizeId;
    const response = await postJob(job);
    expect(response.status).toBe(400);
    expect((await response.json()).error).toMatch(/bookSizeId/);
  });
});
