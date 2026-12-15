import "server-only";
import { loadStudentLab, loadTeacherData } from "@/lib/lab/teacher";
import { expLabel, filterRows, MODE_LABEL, PRACTICAL_IDS, readReport, readSummary, reportHasText, type TeacherRow } from "@/lib/lab/teacher-core";
import { practicalById } from "@/lib/lab/practicals";
import { gradeReport, SECTIONS } from "@/lib/lab/report";
import type { AdminLabList, AdminLabRecord, AdminLabRow } from "./contract";
import { ApiFail } from "./respond";

/**
 * The website's /admin/lab pages for the app (read only): the same loaders
 * (src/lib/lab/teacher.ts) and the same pure parts (teacher-core), so the
 * numbers, the report and the checklist read exactly as on the website.
 * Callers are admin routes (any admin, view-only too), as the website's
 * requireAdmin pages are.
 */

const modeLabel = (m: string) => MODE_LABEL[m] ?? m;

function snippet(r: TeacherRow): string | null {
  const t = r.report?.text?.results.trim() || r.report?.text?.aim.trim() || "";
  if (!t) return null;
  return t.length > 140 ? `${t.slice(0, 140).trimEnd()}...` : t;
}

export function toLabRow(r: TeacherRow): AdminLabRow {
  return {
    userId: r.userId,
    name: r.name,
    cohortId: r.cohortId,
    cohort: r.cohort,
    exp: r.exp,
    expTitle: r.expTitle,
    at: r.at,
    mode: r.mode,
    modeLabel: modeLabel(r.mode),
    usable: r.usable,
    key: r.key ? r.key.text : null,
    runs: r.runs,
    report: r.report ? { met: r.report.met, total: r.report.total, hasText: reportHasText(r.report) } : null,
    snippet: snippet(r),
  };
}

export const PRACTICALS_LIST = () => PRACTICAL_IDS.map((id) => ({ id, title: expLabel(id) }));

/** GET /admin/lab: every student's practicals, filtered like the website's form (cohort, practical, name). */
export async function adminLabList(f: { q?: string; cohort?: string; exp?: string }): Promise<AdminLabList> {
  const data = await loadTeacherData();
  const practicals = PRACTICALS_LIST();
  if (data.status === "not-ready") return { v: 1, status: "not_ready", practicals, cohorts: [], inScope: 0, rows: [] };
  if (data.status !== "ok") throw new ApiFail("server_error", "Lab work didn't load. Try again.");
  const q = (f.q ?? "").slice(0, 80);
  const exp = f.exp && PRACTICAL_IDS.includes(f.exp) ? f.exp : "";
  const cohortOk = f.cohort === "none" || data.cohorts.some((c) => c.id === f.cohort);
  const cohort = cohortOk ? (f.cohort ?? "") : "";
  const rows = filterRows(data.rows, { q, cohort, exp });
  const inScope = data.students.filter((s) => (!cohort ? true : cohort === "none" ? !s.cohortId : s.cohortId === cohort)).length;
  return { v: 1, status: "ok", practicals, cohorts: data.cohorts, inScope, rows: rows.map(toLabRow) };
}

/** GET /admin/lab/:userId/:exp?run=: one student's practical, with its numbers and full report. Null when there is none. */
export async function adminLabRecord(userId: string, exp: string, runId: string | null): Promise<AdminLabRecord | null> {
  const practical = practicalById(exp);
  if (!practical) return null;
  const res = await loadStudentLab(userId, exp);
  if (res.status === "none") return null;
  if (res.status === "not-ready") return { v: 1, status: "not_ready" };
  if (res.status !== "ok") throw new ApiFail("server_error", "This student's Lab work didn't load. Try again.");

  const chosen = res.runs.find((r) => r.id === runId) ?? res.runs.find((r) => readReport(r.summary)) ?? res.runs[0]!;
  const summary = readSummary(chosen.summary);
  const report = readReport(chosen.summary);
  let view: ReturnType<typeof practical.data> | null = null;
  try {
    view = summary ? practical.data(summary) : null;
  } catch {
    view = null;
  }
  let checks: { label: string; met: boolean; feedback: string }[] = [];
  if (summary && report?.text) {
    try {
      checks = gradeReport(report.text, practical.report, summary).items.map((it) => ({ label: it.label, met: it.met, feedback: it.feedback }));
    } catch {
      checks = [];
    }
  }
  const facts: { label: string; value: string }[] = summary
    ? [
        { label: "Run type", value: modeLabel(chosen.mode) },
        { label: "Enough clean trials", value: summary.usable ? "Yes" : "No" },
        ...(summary.diff !== null && Number.isFinite(summary.diff) ? [{ label: practical.classSpec.label, value: `${summary.diff.toFixed(practical.classSpec.dp)}${practical.classSpec.unit ? ` ${practical.classSpec.unit}` : ""}` }] : []),
      ]
    : [];
  return {
    v: 1,
    status: "ok",
    userId,
    name: res.name,
    cohort: res.cohort,
    exp,
    expTitle: expLabel(exp),
    run: chosen.id,
    runs: res.runs.map((r) => ({ id: r.id, at: r.created_at, modeLabel: modeLabel(r.mode) })),
    numbers: summary && view ? { facts, tables: view.tables, chart: view.chart, exclusions: view.exclusions, reading: view.reading || null } : null,
    report: report
      ? {
          met: report.met,
          total: report.total,
          sections: report.text ? SECTIONS.map((s) => ({ title: s.title, text: report.text![s.id].trim() })) : null,
          checks,
        }
      : null,
  };
}
