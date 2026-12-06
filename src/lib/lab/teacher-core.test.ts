import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const h = vi.hoisted(() => ({ result: { data: [] as unknown[], error: null as unknown } }));
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    from: () => {
      const q: Record<string, unknown> = {};
      const chain = () => q;
      for (const k of ["select", "eq", "order", "limit"]) q[k] = chain;
      q.range = async () => h.result;
      q.then = (res: (v: unknown) => unknown) => res(h.result);
      return q;
    },
  }),
}));

import { buildRows, filterRows, formatKey, readReport, teacherCsv, type Person, type RunRecord } from "./teacher-core";
import { isMissingTable, loadTeacherData } from "./teacher";

const people: Person[] = [
  { id: "u1", name: "Asha", cohortId: "c1" },
  { id: "u2", name: "=HYPERLINK(\"x\")", cohortId: null },
];
const names = new Map([["c1", "Batch A"]]);
const run = (id: string, user: string, exp: string, at: string, summary: unknown, mode = "timed"): RunRecord => ({ id, user_id: user, exp_id: exp, cohort_id: null, mode, variant: null, created_at: at, summary });
const text = { aim: "a", method: "m", results: "r", discussion: "d" };

describe("teacher rows", () => {
  const runs = [
    run("r1", "u1", "stroop", "2026-12-01T10:00:00Z", { usable: true, diff: 80, conditions: [], measures: {} }),
    run("r2", "u1", "stroop", "2026-12-03T10:00:00Z", { usable: false, diff: 10, conditions: [], measures: {} }),
    run("r3", "u1", "stroop", "2026-12-02T10:00:00Z", { usable: true, diff: 95.4, report: { met: 5, total: 7, text } }),
    run("r4", "u2", "stroop", "2026-12-02T10:00:00Z", { usable: true, diff: -20, report: { met: 1, total: 7, text: { ...text, aim: "=1+1" } } }),
    run("r5", "nobody", "stroop", "2026-12-02T10:00:00Z", { usable: true, diff: 1 }),
  ];
  const rows = buildRows(runs, people, names);

  it("keeps one row per student and practical, from the latest usable run", () => {
    expect(rows).toHaveLength(2);
    const a = rows.find((r) => r.userId === "u1")!;
    expect(a).toMatchObject({ runId: "r3", openRunId: "r3", usable: true, runs: 3, cohort: "Batch A" });
    expect(a.report).toMatchObject({ met: 5, total: 7 });
    expect(rows.find((r) => r.userId === "u2")!.cohort).toBe("No cohort");
  });

  it("filters by name, cohort and practical", () => {
    expect(filterRows(rows, { q: "ash" })).toHaveLength(1);
    expect(filterRows(rows, { cohort: "c1" })).toHaveLength(1);
    expect(filterRows(rows, { cohort: "none" })).toHaveLength(1);
    expect(filterRows(rows, { exp: "reaction-time" })).toHaveLength(0);
  });

  it("escapes formula characters in the CSV", () => {
    const csv = teacherCsv(rows);
    expect(csv).toContain("'=HYPERLINK");
    expect(csv).toContain("'=1+1");
    expect(csv.split("\r\n")[0]).toContain("Checklist met");
    // A negative key number stays a plain number.
    expect(csv).toMatch(/,-20,/);
  });

  it("reads reports and key numbers defensively", () => {
    expect(readReport(null)).toBeNull();
    expect(readReport({ report: { met: "x" } })).toBeNull();
    expect(formatKey("stroop", { diff: "x" })).toBeNull();
    expect(formatKey("nope", { diff: 1 })).toBeNull();
  });
});

describe("loader before the SQL is pasted", () => {
  it("knows a missing table", () => {
    expect(isMissingTable({ code: "42P01" })).toBe(true);
    expect(isMissingTable({ code: "PGRST205", message: "Could not find the table 'public.lab_runs' in the schema cache" })).toBe(true);
    expect(isMissingTable({ message: "timeout" })).toBe(false);
  });
  it("answers not-ready for a missing table and error for other failures", async () => {
    h.result = { data: [], error: { code: "42P01", message: 'relation "lab_runs" does not exist' } };
    expect(await loadTeacherData()).toEqual({ status: "not-ready" });
    h.result = { data: [], error: { message: "boom" } };
    expect(await loadTeacherData()).toEqual({ status: "error" });
  });
});
