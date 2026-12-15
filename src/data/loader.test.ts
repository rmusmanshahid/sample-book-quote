import catalogue from "./catalogue.json";
import costingData from "./costing-data.json";
import rules from "./rules.json";
import { data, parseData } from "./loader";

/** A fresh copy of the real files, safe to break in one test. */
function realFiles() {
  return structuredClone({ catalogue, costingData, rules });
}

describe("data loader", () => {
  it("loads the real files", () => {
    expect(() => parseData(realFiles())).not.toThrow();
    expect(data.catalogue.fabrics).toHaveLength(6);
    expect(data.costingData.productionSteps).toHaveLength(6);
    expect(data.rules.bookCapacity).toBe(40);
    expect(data.rules.complexity.bandTable.some.hard).toBe("high");
  });

  it("rejects a repeated fabric id", () => {
    const files = realFiles();
    files.catalogue.fabrics[1].id = "plain-weave";
    expect(() => parseData(files)).toThrow(
      /src\/data\/catalogue\.json\n {2}fabrics\.1\.id: repeated id "plain-weave"/,
    );
  });

  it("rejects a repeated production step id", () => {
    const files = realFiles();
    files.costingData.productionSteps[2].id = "cutting";
    expect(() => parseData(files)).toThrow(
      /src\/data\/costing-data\.json\n {2}productionSteps\.2\.id: repeated id "cutting"/,
    );
  });

  it("rejects a missing field", () => {
    const files = realFiles();
    Reflect.deleteProperty(files.costingData.rates, "workerPencePerHour");
    expect(() => parseData(files)).toThrow(
      /src\/data\/costing-data\.json\n {2}rates\.workerPencePerHour: /,
    );
  });

  it("rejects a swatch group with no row in bandTable", () => {
    const files = realFiles();
    Reflect.deleteProperty(files.rules.complexity.bandTable, "some");
    expect(() => parseData(files)).toThrow(
      /src\/data\/rules\.json\n {2}complexity\.bandTable\.some: no row for swatch group "some"/,
    );
  });

  it("rejects a bandTable row missing a handling rating", () => {
    const files = realFiles();
    Reflect.deleteProperty(files.rules.complexity.bandTable.few, "hard");
    expect(() => parseData(files)).toThrow(
      /complexity\.bandTable\.few\.hard: no band for handling rating "hard"/,
    );
  });

  it("rejects a step timed by itself that has no run times", () => {
    const files = realFiles();
    Reflect.deleteProperty(files.costingData.productionSteps[0], "run");
    expect(() => parseData(files)).toThrow(/productionSteps\.0\.run: /);
  });
});
