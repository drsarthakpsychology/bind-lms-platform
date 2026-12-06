/**
 * The teacher's view of Lab practicals: pure parts (no database), so they are
 * easy to test. The loader that reads lab_runs is in ./teacher (server only).
 */
import { csvCell } from "@/lib/insights/learning";
import type { ReportText, RunSummary } from "./practical";
import { webExperimentById } from "./experiments3";
import { practicalById, PRACTICALS } from "./practicals";
import { SECTIONS } from "./report";

/** One row of lab_runs as the list reads it (no trials). */
export type RunRecord = { id: string; user_id: string; exp_id: string; cohort_id: string | null; mode: string; variant: string | null; created_at: string; summary: unknown };
export type Person = { id: string; name: string; cohortId: string | null };

export type ReportRead = { met: number; total: number; text: ReportText | null };

export type TeacherRow = {
  userId: string;
  name: string;
  cohortId: string | null;
  cohort: string;
  exp: string;
  expTitle: string;
  /** The run the key number comes from. */
  runId: string;
  /** The run to open: the one holding the report when there is one. */
  openRunId: string;
  at: string;
  mode: string;
  usable: boolean;
  key: { label: string; unit: string; value: number; text: string } | null;
  runs: number;
  report: ReportRead | null;
};

export const expLabel = (id: string) => webExperimentById(id)?.title ?? id;

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const fin = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);

export function readReport(summary: unknown): ReportRead | null {
  if (!isObj(summary) || !isObj(summary.report)) return null;
  const r = summary.report;
  if (!fin(r.met) || !fin(r.total)) return null;
  let text: ReportText | null = null;
  if (isObj(r.text)) {
    const t = r.text;
    text = { aim: "", method: "", results: "", discussion: "" };
    for (const s of SECTIONS) text[s.id] = typeof t[s.id] === "string" ? (t[s.id] as string) : "";
  }
  return { met: r.met, total: r.total, text };
}

export function reportHasText(r: ReportRead | null): boolean {
  return !!r?.text && SECTIONS.some((s) => r.text![s.id].trim() !== "");
}

/** A stored summary as a RunSummary, or null when it is not shaped like one. */
export function readSummary(raw: unknown): RunSummary | null {
  if (!isObj(raw) || !Array.isArray(raw.conditions) || !isObj(raw.measures)) return null;
  return raw as unknown as RunSummary;
}

const usableOf = (raw: unknown) => isObj(raw) && raw.usable === true;

export function formatKey(exp: string, summary: unknown): TeacherRow["key"] {
  const p = practicalById(exp);
  if (!p || !isObj(summary) || !fin(summary.diff)) return null;
  const { label, unit, dp } = p.classSpec;
  return { label, unit, value: summary.diff, text: `${summary.diff.toFixed(dp)}${unit ? ` ${unit}` : ""}` };
}

/** Newest first by time, then id, so the order never wobbles. */
const newest = (a: RunRecord, b: RunRecord) => (a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : a.id < b.id ? -1 : 1);

/**
 * One row per student and practical: the latest usable run gives the key
 * number (the latest run when none is usable); the report comes from the
 * newest run that has one.
 */
export function buildRows(runs: readonly RunRecord[], people: readonly Person[], cohortNames: ReadonlyMap<string, string>): TeacherRow[] {
  const byPerson = new Map(people.map((p) => [p.id, p]));
  const groups = new Map<string, RunRecord[]>();
  for (const r of runs) {
    if (!byPerson.has(r.user_id) || !practicalById(r.exp_id)) continue;
    const k = `${r.user_id}|${r.exp_id}`;
    groups.set(k, [...(groups.get(k) ?? []), r]);
  }
  const rows: TeacherRow[] = [];
  for (const g of groups.values()) {
    g.sort(newest);
    const person = byPerson.get(g[0].user_id)!;
    const exp = g[0].exp_id;
    const usable = g.find((r) => usableOf(r.summary));
    const pick = usable ?? g[0];
    const withReport = g.find((r) => readReport(r.summary));
    const cohortId = person.cohortId ?? pick.cohort_id;
    rows.push({
      userId: person.id,
      name: person.name,
      cohortId,
      cohort: cohortId ? (cohortNames.get(cohortId) ?? "Other cohort") : "No cohort",
      exp,
      expTitle: expLabel(exp),
      runId: pick.id,
      openRunId: (withReport ?? pick).id,
      at: pick.created_at,
      mode: pick.mode,
      usable: !!usable,
      key: formatKey(exp, pick.summary),
      runs: g.length,
      report: withReport ? readReport(withReport.summary) : null,
    });
  }
  return rows.sort((a, b) => a.exp.localeCompare(b.exp) || a.name.localeCompare(b.name));
}

export type TeacherFilter = { q?: string; cohort?: string; exp?: string };

export function filterRows(rows: readonly TeacherRow[], f: TeacherFilter): TeacherRow[] {
  const q = (f.q ?? "").trim().toLowerCase();
  return rows.filter((r) => (!q || r.name.toLowerCase().includes(q)) && (!f.cohort || (f.cohort === "none" ? !r.cohortId : r.cohortId === f.cohort)) && (!f.exp || r.exp === f.exp));
}

export const PRACTICAL_IDS: readonly string[] = PRACTICALS.map((p) => p.id);

export const MODE_LABEL: Record<string, string> = { timed: "Timed", untimed: "Untimed", sample: "Sample data" };

export const CSV_HEADER = ["Student", "Cohort", "Practical", "Date", "Run type", "Usable run", "Runs kept", "Key number", "Key number is", "Checklist met", "Checklist total", "Aim", "Method", "Results", "Discussion"] as const;

/** The list as CSV. Every cell goes through csvCell, which neutralises spreadsheet formulas. */
export function teacherCsv(rows: readonly TeacherRow[]): string {
  const lines = [CSV_HEADER.map(csvCell).join(",")];
  for (const r of rows) {
    const t = r.report?.text;
    lines.push(
      [
        r.name,
        r.cohort,
        r.expTitle,
        r.at.slice(0, 10),
        MODE_LABEL[r.mode] ?? r.mode,
        r.usable ? "Yes" : "No",
        r.runs,
        r.key ? Number(r.key.value.toFixed(practicalById(r.exp)?.classSpec.dp ?? 1)) : "",
        r.key ? `${r.key.label}${r.key.unit ? ` (${r.key.unit})` : ""}` : "",
        r.report?.met ?? "",
        r.report?.total ?? "",
        t?.aim ?? "",
        t?.method ?? "",
        t?.results ?? "",
        t?.discussion ?? "",
      ]
        .map((v) => (typeof v === "number" ? String(v) : csvCell(v)))
        .join(","),
    );
  }
  return lines.join("\r\n") + "\r\n";
}
