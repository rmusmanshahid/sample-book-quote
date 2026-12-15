// Helpers for the costing steps, which run only for a job that passes every
// rule: a null field or an unknown id here is a bug, so it throws.

export function required<Value>(value: Value | null, field: string): Value {
  if (value === null) {
    throw new Error(`The job has no ${field}.`);
  }
  return value;
}

export function byId<Option extends { id: string }>(options: Option[], id: string): Option {
  const option = options.find((candidate) => candidate.id === id);
  if (!option) {
    throw new Error(`"${id}" is not in the catalogue.`);
  }
  return option;
}
