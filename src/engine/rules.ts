import Decimal from "decimal.js";
import type { Issue, RuleId } from "@/contract/quote";
import { addDays, daysBetween, formatDisplayDate, isCalendarDate } from "./dates";
import { countDistinctSwatches } from "./swatches";
import type { CalendarDate, Data, Job } from "./types";

// One function per configuration rule (SPEC §6). Messages, fields and kinds
// match the table exactly. A field gets at most one issue: where two rows could
// both apply to a field, only the first row in the table is reported.

function issue(field: string, rule: RuleId, kind: Issue["kind"], message: string): Issue {
  return { field, rule, kind, message };
}

const isWholeNumberAtLeastOne = (value: number) => Number.isInteger(value) && value >= 1;

const ids = (options: { id: string }[]) => new Set(options.map((option) => option.id));

/** B1: the job has fabric lines, and each line has a fabric from the catalogue. */
export function ruleB1(job: Job, data: Data): Issue[] {
  const lines = job.fabricLines ?? [];
  if (lines.length === 0) {
    return [issue("fabricLines", "B1", "missing", "Add a fabric and its colours.")];
  }
  const fabrics = ids(data.catalogue.fabrics);
  return lines.flatMap((line, index) => {
    const field = `fabricLines.${index}.fabricId`;
    if (line.fabricId === null) {
      return [issue(field, "B1", "missing", "Choose a fabric.")];
    }
    if (!fabrics.has(line.fabricId)) {
      return [issue(field, "B1", "invalid", "Choose a fabric from the list.")];
    }
    return [];
  });
}

/**
 * B2: a fabric appears on only one line; the later line gets the issue. A
 * fabric not in the catalogue is left to B1, the earlier row in the table.
 */
export function ruleB2(job: Job, data: Data): Issue[] {
  const fabrics = ids(data.catalogue.fabrics);
  const seen = new Set<string>();
  return (job.fabricLines ?? []).flatMap((line, index) => {
    const id = line.fabricId;
    if (id === null || !fabrics.has(id)) return [];
    if (!seen.has(id)) {
      seen.add(id);
      return [];
    }
    return [
      issue(
        `fabricLines.${index}.fabricId`,
        "B2",
        "invalid",
        "This fabric is already on the job. Change its number of colours instead.",
      ),
    ];
  });
}

/** B3: each line's colours is a whole number of at least 1. */
export function ruleB3(job: Job): Issue[] {
  return (job.fabricLines ?? []).flatMap((line, index) => {
    const field = `fabricLines.${index}.colours`;
    if (line.colours === null) {
      return [issue(field, "B3", "missing", "Enter the number of colours.")];
    }
    if (!isWholeNumberAtLeastOne(line.colours)) {
      return [
        issue(field, "B3", "invalid", "The number of colours must be a whole number of at least 1."),
      ];
    }
    return [];
  });
}

/** B4: the distinct swatches fit in the book. */
export function ruleB4(job: Job, data: Data): Issue[] {
  const count = countDistinctSwatches(job);
  const capacity = data.rules.bookCapacity;
  if (count <= capacity) return [];
  return [
    issue(
      "fabricLines",
      "B4",
      "invalid",
      `A book can hold at most ${capacity} distinct swatches. This one has ${count}.`,
    ),
  ];
}

/** B5: the number of books is a whole number of at least 1. */
export function ruleB5(job: Job): Issue[] {
  if (job.numberOfBooks === null) {
    return [issue("numberOfBooks", "B5", "missing", "Enter the number of books.")];
  }
  if (!isWholeNumberAtLeastOne(job.numberOfBooks)) {
    return [
      issue("numberOfBooks", "B5", "invalid", "The number of books must be a whole number of at least 1."),
    ];
  }
  return [];
}

/** B6: a book size, a cover type and an edge finish are chosen from the catalogue. */
export function ruleB6(job: Job, data: Data): Issue[] {
  const choices = [
    { field: "bookSizeId", value: job.bookSizeId, options: data.catalogue.bookSizes, missing: "Choose a book size." },
    { field: "coverTypeId", value: job.coverTypeId, options: data.catalogue.coverTypes, missing: "Choose a cover type." },
    { field: "edgeFinishId", value: job.edgeFinishId, options: data.catalogue.edgeFinishes, missing: "Choose an edge finish." },
  ];
  return choices.flatMap(({ field, value, options, missing }) => {
    if (value === null) return [issue(field, "B6", "missing", missing)];
    if (!ids(options).has(value)) {
      return [issue(field, "B6", "invalid", "Choose an option from the list.")];
    }
    return [];
  });
}

/** B7: the date required is a real date at least the minimum lead days after today. */
export function ruleB7(job: Job, data: Data, today: CalendarDate): Issue[] {
  const date = job.dateRequired;
  if (date === null) {
    return [issue("dateRequired", "B7", "missing", "Enter the date required.")];
  }
  if (!isCalendarDate(date)) {
    return [issue("dateRequired", "B7", "invalid", "Enter a valid date.")];
  }
  const minimum = data.rules.leadTimeDays.minimum;
  if (daysBetween(today, date) < minimum) {
    const earliest = formatDisplayDate(addDays(today, minimum));
    return [
      issue("dateRequired", "B7", "invalid", `Too soon. The earliest possible date is ${earliest}.`),
    ];
  }
  return [];
}

/** B8: the margin is within the allowed range and has at most one decimal place. */
export function ruleB8(job: Job, data: Data): Issue[] {
  // A null margin means the default margin (SPEC §5).
  if (job.marginPercent === null) return [];
  const margin = new Decimal(job.marginPercent);
  const { minPercent, maxPercent } = data.rules.margin;
  if (margin.lessThan(minPercent) || margin.greaterThan(maxPercent)) {
    return [
      issue(
        "marginPercent",
        "B8",
        "invalid",
        `The margin must be between ${minPercent}% and ${maxPercent}%.`,
      ),
    ];
  }
  if (margin.decimalPlaces() > 1) {
    return [
      issue("marginPercent", "B8", "invalid", "The margin can have at most one decimal place."),
    ];
  }
  return [];
}
