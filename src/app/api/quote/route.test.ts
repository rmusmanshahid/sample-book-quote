import { emptyJob } from "@/engine/test-jobs";
import { POST } from "./route";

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
  it("returns the summary and the B1 issue for the empty job", async () => {
    const response = await postJob(emptyJob);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      valid: false,
      summary: { distinctSwatches: 0, bookCapacity: 40 },
      issues: [
        {
          field: "fabricLines",
          rule: "B1",
          kind: "missing",
          message: "Add a fabric and its colours.",
        },
      ],
    });
  });

  it("accepts null in every field", async () => {
    const response = await postJob({ ...emptyJob, fabricLines: null });
    expect(response.status).toBe(200);
  });

  it("passes a badly written date on to the rules instead of rejecting it", async () => {
    const response = await postJob({ ...emptyJob, dateRequired: "next week" });
    expect(response.status).toBe(200);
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
