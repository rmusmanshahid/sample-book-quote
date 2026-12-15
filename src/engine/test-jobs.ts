// Jobs shared by the engine tests.
import type { FabricLine } from "@/contract/quote";
import type { CalendarDate, Job } from "./types";

/** The fixed "today" the engine tests pass in. */
export const testToday: CalendarDate = "2026-12-15";

/** The job as the screen first sends it: nothing entered. */
export const emptyJob: Job = {
  fabricLines: [],
  bookSizeId: null,
  coverTypeId: null,
  edgeFinishId: null,
  numberOfBooks: null,
  dateRequired: null,
  notes: null,
  marginPercent: null,
};

export function jobWith(fabricLines: FabricLine[] | null): Job {
  return { ...emptyJob, fabricLines };
}

/**
 * Worked example 1 (SPEC §6): a job that passes every rule. The date is 15 days
 * after testToday, and a null margin means the default.
 */
export const exampleJob: Job = {
  fabricLines: [
    { fabricId: "plain-weave", colours: 4 },
    { fabricId: "chenille", colours: 6 },
    { fabricId: "velvet", colours: 8 },
  ],
  bookSizeId: "medium",
  coverTypeId: "standard",
  edgeFinishId: "pinked",
  numberOfBooks: 100,
  dateRequired: "2026-12-30",
  notes: null,
  marginPercent: null,
};
