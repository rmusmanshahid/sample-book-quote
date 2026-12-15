// Jobs shared by the engine tests.
import type { FabricLine } from "@/contract/quote";
import type { Job } from "./types";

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
