import { ANTIDEPRESSANTS } from "./antidepressants";
import { ANTIPSYCHOTICS } from "./antipsychotics";
import { OTHERS, SLEEP_ANXIETY, STABILISERS } from "./others";
import { CARE } from "./care";
import type { Med, MedGroup } from "./types";

export const MEDS: Med[] = [...ANTIDEPRESSANTS, ...ANTIPSYCHOTICS, ...STABILISERS, ...SLEEP_ANXIETY, ...OTHERS].map((m) => ({ ...m, care: CARE[m.id] }));
export const GROUPS: MedGroup[] = ["Antidepressants", "Antipsychotics", "Mood stabilisers", "Anxiety and sleep", "ADHD, dementia and addiction", "Side-effect medicines"];

export function medById(id: string): Med | undefined {
  return MEDS.find((m) => m.id === id);
}

export { searchMeds, type MedIndexRow } from "./search";
import type { MedIndexRow } from "./search";

/** What the medicine is for, in one short line: the list shows this, never a dose. */
export function usedFor(m: { uses: string[] }): string {
  return m.uses.slice(0, 3).join(", ");
}

export function medIndex(): MedIndexRow[] {
  return MEDS.map((m) => ({ id: m.id, name: m.name, cls: m.cls, group: m.group, brands: m.brands, uses: m.uses, line: usedFor(m) }));
}

export type { Med, MedGroup, Dose } from "./types";
