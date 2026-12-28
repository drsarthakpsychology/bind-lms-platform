/** Every case file (server only: answers and document text are here). */
import { CASES_A } from "./cases-a";
import { CASES_B } from "./cases-b";
import { CASES_C } from "./cases-c";
import { CASES_D } from "./cases-d";
import { CASES_E } from "./cases-e";
import { CASES_F } from "./cases-f";
import { CASES_G } from "./cases-g";
import { CASES_H } from "./cases-h";
import { CASES_I } from "./cases-i";
import { CASES_J } from "./cases-j";
import { CASES_K } from "./cases-k";
import type { CaseFile } from "./types";

export const CASE_FILES: CaseFile[] = [...CASES_A, ...CASES_B, ...CASES_C, ...CASES_D, ...CASES_E, ...CASES_F, ...CASES_G, ...CASES_H, ...CASES_I, ...CASES_J, ...CASES_K];

/** The case files a student can open: retired ones are never dealt. */
export const OPEN_CASE_FILES: CaseFile[] = CASE_FILES.filter((f) => !f.retired);

export function caseFileById(id: unknown): CaseFile | undefined {
  return typeof id === "string" ? CASE_FILES.find((f) => f.id === id) : undefined;
}
