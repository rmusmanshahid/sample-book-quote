import type { z } from "zod";
import catalogueJson from "./catalogue.json";
import costingDataJson from "./costing-data.json";
import rulesJson from "./rules.json";
import {
  catalogueSchema,
  costingDataSchema,
  rulesSchema,
  type Catalogue,
  type CostingData,
  type Rules,
} from "./schemas";

export type Data = {
  catalogue: Catalogue;
  costingData: CostingData;
  rules: Rules;
};

type RawData = { catalogue: unknown; costingData: unknown; rules: unknown };

/**
 * Checks the three data files against their schemas. Throws one error that
 * names every file and field that fails, so a bad file stops the server.
 */
export function parseData(raw: RawData): Data {
  const problems: string[] = [];

  function check<Schema extends z.ZodType>(
    file: string,
    schema: Schema,
    value: unknown,
  ): z.output<Schema> {
    const result = schema.safeParse(value);
    if (!result.success) {
      const lines = result.error.issues.map(
        (issue) => `  ${issue.path.join(".") || "(file)"}: ${issue.message}`,
      );
      problems.push(`src/data/${file}\n${lines.join("\n")}`);
    }
    return result.data as z.output<Schema>;
  }

  const catalogue = check("catalogue.json", catalogueSchema, raw.catalogue);
  const costingData = check(
    "costing-data.json",
    costingDataSchema,
    raw.costingData,
  );
  const rules = check("rules.json", rulesSchema, raw.rules);

  if (problems.length > 0) {
    throw new Error(`Data files failed their checks:\n${problems.join("\n")}`);
  }
  return { catalogue, costingData, rules };
}

// The JSON files are bundled with the server as modules. This runs once, the
// first time the module is imported, and the result is held in memory.
export const data: Data = parseData({
  catalogue: catalogueJson,
  costingData: costingDataJson,
  rules: rulesJson,
});
