import type { Issue } from "@/contract/quote";
import { ruleB1, ruleB2, ruleB3, ruleB4, ruleB5, ruleB6, ruleB7, ruleB8 } from "./rules";
import type { CalendarDate, Data, Job } from "./types";

/**
 * Runs every configuration rule (SPEC §6). The issues follow the order of the
 * form: fabrics, then book size, cover and edge finish (B6) before the number
 * of books (B5), then the date and the margin.
 */
export function validateJob(job: Job, data: Data, today: CalendarDate): Issue[] {
  return [
    ...ruleB1(job, data),
    ...ruleB2(job, data),
    ...ruleB3(job),
    ...ruleB4(job, data),
    ...ruleB6(job, data),
    ...ruleB5(job),
    ...ruleB7(job, data, today),
    ...ruleB8(job, data),
  ];
}
