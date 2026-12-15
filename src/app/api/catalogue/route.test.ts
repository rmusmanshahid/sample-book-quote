import { GET } from "./route";

/** Every object key in a JSON value, at any depth. */
function allKeys(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(allKeys);
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) => [
      key,
      ...allKeys(child),
    ]);
  }
  return [];
}

const displayKeys = new Set([
  "fabrics",
  "bookSizes",
  "coverTypes",
  "edgeFinishes",
  "margin",
  "minimumLeadDays",
  "id",
  "name",
  "swatchSize",
  "defaultPercent",
  "minPercent",
  "maxPercent",
]);

describe("GET /api/catalogue", () => {
  it("returns the choices and the margin range", async () => {
    const response = GET();
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.fabrics).toHaveLength(6);
    expect(body.fabrics[2]).toEqual({ id: "chenille", name: "Chenille" });
    expect(body.bookSizes[1]).toEqual({
      id: "medium",
      name: "Medium",
      swatchSize: "15 × 15 cm",
    });
    expect(body.coverTypes[0]).toEqual({ id: "standard", name: "Standard" });
    expect(body.edgeFinishes[1]).toEqual({ id: "pinked", name: "Pinked" });
    expect(body.margin).toEqual({
      defaultPercent: 30,
      minPercent: 20,
      maxPercent: 50,
    });
    expect(body.minimumLeadDays).toBe(7);
  });

  it("contains no cost, time, rate or handling field", async () => {
    const keys = allKeys(await GET().json());
    expect(
      keys.filter((key) =>
        /cost|pence|minutes|rate|handling|setup|run|metre|carton/i.test(key),
      ),
    ).toEqual([]);
    expect(keys.filter((key) => !displayKeys.has(key))).toEqual([]);
  });
});
