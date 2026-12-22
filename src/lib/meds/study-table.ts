/**
 * Dose and test lines for the Study modules, read from the medicine pages.
 * The medicine pages (this folder) are the one place where a dose, a brand or
 * a test is written down; Study tables call these, so the two never disagree.
 * Output is course markdown (src/lib/study/parse.ts).
 */
import { ANTIDEPRESSANTS } from "./antidepressants";
import { ANTIPSYCHOTICS } from "./antipsychotics";
import { OTHERS, SLEEP_ANXIETY, STABILISERS } from "./others";
import type { MedFacts } from "./types";
import { halfLifeOf } from "./visuals";

const ALL: MedFacts[] = [...ANTIDEPRESSANTS, ...ANTIPSYCHOTICS, ...STABILISERS, ...SLEEP_ANXIETY, ...OTHERS];

function med(id: string): MedFacts {
  const m = ALL.find((x) => x.id === id);
  if (!m) throw new Error(`No medicine page for "${id}"`);
  return m;
}
const low = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

/** "25 mg (gentle start); 50 mg (usual start); ...": every dose on the medicine's page. */
export function medDoses(id: string): string {
  return med(id)
    .doses.map((d) => `${d.amount}: ${low(d.label)}`)
    .join("; ");
}

/** A table of doses for several medicines. `extra`: whole rows for medicines that have no page of their own. */
export function doseTable(ids: string[], extra: string[] = []): string {
  return ["| Medicine | Doses |", "|---|---|", ...ids.map((id) => `| ${med(id).name} | ${medDoses(id)} |`), ...extra].join("\n");
}

/** Brands beside the notes a module adds about each medicine. */
export function notesTable(rows: Record<string, string>, extra: string[] = []): string {
  return ["| Medicine | Indian brands | Notes |", "|---|---|---|", ...Object.entries(rows).map(([id, note]) => `| ${med(id).name} | ${med(id).brands.join(", ")} | ${note} |`), ...extra].join("\n");
}

/** The tests on the medicine's page, one per line of the page. */
export function medChecks(id: string): string[] {
  return med(id).checks;
}

/** The half-life on the medicine's page. */
export function medHalfLife(id: string): string {
  return halfLifeOf(id)?.hl ?? "";
}
