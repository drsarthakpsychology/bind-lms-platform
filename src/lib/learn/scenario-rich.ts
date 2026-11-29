import type { Scenario } from "./scenarios";
import { RICH_A } from "./scenario-rich/batch-a";
import { RICH_B } from "./scenario-rich/batch-b";
import { RICH_C } from "./scenario-rich/batch-c";
import { RICH_D } from "./scenario-rich/batch-d";
import { RICH_E } from "./scenario-rich/batch-e";
import { NEW_A } from "./scenario-rich/new-a";
import { NEW_B } from "./scenario-rich/new-b";

/**
 * The most used "What would you do?" cases, rebuilt as deep case
 * discussions: the case file in labelled parts, 4 to 6 graded choices each
 * with what happens and why, three hints per step, the concept, the clinical
 * point, common errors and a debrief. Same ids as the cases they replace, so
 * answer history carries on.
 */
const ALL: Scenario[] = [...RICH_A, ...RICH_B, ...RICH_C, ...RICH_D, ...RICH_E];

export const RICH_SCENARIOS = new Map(ALL.map((s) => [s.id, s]));

/** New deep cases on gaps in the bank (crisis calls, minors and confidentiality, telehealth and more), with their own ids. */
export const NEW_SCENARIOS: Scenario[] = [...NEW_A, ...NEW_B];

/**
 * Near-duplicates folded into another case: the removed id is no longer
 * dealt, and maps to the case that kept its lesson, so answer history and a
 * half-played round still resolve.
 */
export const MERGED_INTO: ReadonlyMap<string, string> = new Map([
  // Same lesson as the deep wy-f057 (routine, play and family after a disaster).
  ["wy-c011", "wy-f057"],
  // Deepak and his manager: the same threat to a named person as the deep wy-r009.
  ["wy-r008", "wy-r009"],
  ["wy-g043", "wy-r009"],
  // Acute dystonia after an antipsychotic: the same lesson twice; wy-e009 is the deep one.
  ["sc-ap-1", "wy-e009"],
  // Criticism at home in schizophrenia: same lesson as wy-t054.
  ["wy-f020", "wy-t054"],
]);
