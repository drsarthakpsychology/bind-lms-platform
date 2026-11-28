/** Every case file (server only: answers and document text are here). */
import { CASES_A } from "./cases-a";
import { CASES_B } from "./cases-b";
import { CASES_C } from "./cases-c";
import { CASES_D } from "./cases-d";
import type { CaseFile } from "./types";

export const CASE_FILES: CaseFile[] = [...CASES_A, ...CASES_B, ...CASES_C, ...CASES_D];

export function caseFileById(id: unknown): CaseFile | undefined {
  return typeof id === "string" ? CASE_FILES.find((f) => f.id === id) : undefined;
}
