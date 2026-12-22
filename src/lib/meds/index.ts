import { CARE } from "./care";
import { FACTS } from "./facts";
import type { Med } from "./types";

export const MEDS: Med[] = FACTS.map((m) => ({ ...m, care: CARE[m.id] }));
export { GROUPS } from "./facts";

export function medById(id: string): Med | undefined {
  return MEDS.find((m) => m.id === id);
}

export { searchMeds, type MedIndexRow } from "./search";
import type { MedIndexRow } from "./search";

import { usesLine } from "./uses";
/** What the medicine is for, in one short line: the list shows this, never a dose. */
export function usedFor(m: { uses: string[] }): string {
  return usesLine(m.uses.slice(0, 3));
}

export function medIndex(): MedIndexRow[] {
  return MEDS.map((m) => ({ id: m.id, name: m.name, cls: m.cls, group: m.group, brands: m.brands, uses: m.uses, line: usedFor(m) }));
}

export type { Med, MedGroup, Dose } from "./types";
