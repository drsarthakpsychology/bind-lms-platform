/**
 * The medicine shapes and the website's search rule, copied unchanged from
 * src/lib/meds (types.ts, search.ts). The page itself is drawn from the
 * server's section plan (src/lib/meds/page.ts), so no page rule lives here.
 */
import type { MedicineRow } from "@/practise/types";

export type MedGroup = "Antidepressants" | "Antipsychotics" | "Mood stabilisers" | "Anxiety and sleep" | "ADHD, dementia and addiction" | "Side-effect medicines";
export type Dose = { amount: string; label: string; use: string; student: string; clinician: string; watch?: string[] };
export type Med = {
  id: string;
  name: string;
  brands: string[];
  group: MedGroup;
  cls: string;
  forms: string;
  student: string;
  clinician: string;
  standout: string[];
  uses: string[];
  doses: Dose[];
  defaultDose: number;
  common: string[];
  serious: string[];
  checks: string[];
  interactions: string[];
  groups: { label: string; text: string }[];
  related: string[];
};
export type Mechanism = { plain: string; targets: { target: string; action: string; effect: string }[]; receptor: { name: string; pick: "Full agonist" | "Partial agonist" | "Antagonist" | "Inverse agonist"; note: string; messenger?: string }; routes: string[]; site: string };
export type HalfLife = { hl: string; meaning: string };

/* ---------------------------------------------------------------- search */
const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
function close(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}
/** The website's searchMeds: name start, brand start, name, brand, class/group/use, then one-letter typos. */
export function searchMeds<R extends Pick<MedicineRow, "name" | "brands" | "cls" | "group" | "uses">>(rows: R[], q: string): R[] {
  const query = norm(q);
  if (!query) return rows;
  const scored: { r: R; s: number }[] = [];
  for (const r of rows) {
    const name = norm(r.name);
    const brands = r.brands.map(norm);
    const words = norm(`${r.cls} ${r.group} ${r.uses.join(" ")}`);
    let s = 0;
    if (name.startsWith(query)) s = 100;
    else if (brands.some((b) => b.startsWith(query))) s = 80;
    else if (name.includes(query)) s = 60;
    else if (brands.some((b) => b.includes(query))) s = 50;
    else if (words.includes(query)) s = 30;
    else if (query.length >= 4 && (close(name, query) || close(name.slice(0, query.length), query))) s = 20;
    if (s) scored.push({ r, s });
  }
  return scored.sort((a, b) => b.s - a.s || a.r.name.localeCompare(b.r.name)).map((x) => x.r);
}
