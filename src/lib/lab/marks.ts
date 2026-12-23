import { WEB_EXPERIMENTS } from "./experiments3";

/**
 * Two marks an admin keeps for each Lab experiment: hidden from students, and
 * checked by a teacher. Both are off until an admin sets them. Stored in
 * admin_settings, one row per experiment, so no new table is needed.
 */
export type LabMark = { hidden: boolean; checked: boolean };
export type LabMarks = Record<string, LabMark>;
export type LabMarkRow = LabMark & { id: string; title: string };

export const MARK_PREFIX = "lab_experiment:";
export const NO_MARK: LabMark = { hidden: false, checked: false };
export const markKey = (id: string) => `${MARK_PREFIX}${id}`;

/** One stored value. Anything unreadable counts as not set. */
export function parseMark(v: unknown): LabMark {
  const o = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  return { hidden: o.hidden === true, checked: o.checked === true };
}

export function marksFrom(rows: readonly { key?: unknown; value?: unknown }[]): LabMarks {
  const out: LabMarks = {};
  for (const r of rows) if (typeof r.key === "string" && r.key.startsWith(MARK_PREFIX)) out[r.key.slice(MARK_PREFIX.length)] = parseMark(r.value);
  return out;
}

export const hiddenIds = (m: LabMarks): string[] => Object.keys(m).filter((id) => m[id].hidden);

/** Every experiment with its marks, in the Lab's order. */
export const markRows = (m: LabMarks): LabMarkRow[] => WEB_EXPERIMENTS.map((e) => ({ id: e.id, title: e.title, ...(m[e.id] ?? NO_MARK) }));
