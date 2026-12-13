import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { STEPS, combine, isMissing, loadPendingSteps, type ProbeDb } from "./pending-steps";

type Answer = { data?: unknown; error?: { code?: string; message?: string } | null; throws?: boolean };

/** A stand-in that answers each table (and table:column list) as told. */
function fakeDb(answers: Record<string, Answer>): ProbeDb & { asked: string[] } {
  const asked: string[] = [];
  return {
    asked,
    from(table: string) {
      return {
        select(cols: string) {
          const a = answers[`${table}:${cols}`] ?? answers[table] ?? { data: [{ id: 1 }] };
          asked.push(`${table}:${cols}`);
          const q = {
            eq: () => q,
            limit: (n: number) => {
              expect(n).toBe(1);
              return q;
            },
            then: (ok: (v: { data: unknown; error: unknown }) => unknown, bad?: (e: unknown) => unknown) => (a.throws ? Promise.reject(new Error("down")) : Promise.resolve({ data: a.data ?? [], error: a.error ?? null })).then(ok, bad),
          };
          return q as never;
        },
      };
    },
  };
}

describe("isMissing", () => {
  it("knows a missing table or column, and nothing else", () => {
    expect(isMissing({ code: "42P01" })).toBe(true);
    expect(isMissing({ code: "PGRST205" })).toBe(true);
    expect(isMissing({ code: "42703", message: "column clinic_attendance.on_time does not exist" })).toBe(true);
    expect(isMissing({ code: "57014", message: "canceling statement due to statement timeout" })).toBe(false);
    expect(isMissing(null)).toBe(false);
  });
});

describe("combine", () => {
  it("waiting beats unknown beats applied", () => {
    expect(combine(["applied", "waiting", "unknown"])).toBe("waiting");
    expect(combine(["applied", "unknown"])).toBe("unknown");
    expect(combine(["applied", "applied"])).toBe("applied");
  });
});

describe("loadPendingSteps", () => {
  it("everything there: nothing waiting", async () => {
    const r = await loadPendingSteps(fakeDb({ feature_flags: { data: [{ key: "testing_lab" }] } }), { superAdmin: false, now: 0 });
    expect(r.waiting).toBe(0);
    expect(r.steps.map((s) => s.state)).toEqual(STEPS.map(() => "applied"));
    expect(r.checkedAt).toBe("1970-01-01T00:00:00.000Z");
  });
  it("a missing column, a missing table and a missing row each mean waiting", async () => {
    const db = fakeDb({
      "clinic_attendance:on_time": { error: { code: "42703", message: "column does not exist" } },
      clinic_day_requests: { error: { code: "PGRST205", message: "schema cache" } },
      feature_flags: { data: [] },
    });
    const r = await loadPendingSteps(db, { superAdmin: true });
    const by = Object.fromEntries(r.steps.map((s) => [s.id, s]));
    expect(by.attendance!.state).toBe("waiting");
    expect(by["opd-teams"]!.state).toBe("waiting");
    expect(by["testing-lab"]!.state).toBe("waiting");
    expect(by["lab-work"]!.state).toBe("applied");
    expect(by.attendance!.file).toBe("2026_12_06_attendance_tracking.sql");
    expect(r.waiting).toBe(3);
  });
  it("a check that fails for another reason says unknown, never waiting or applied", async () => {
    const r = await loadPendingSteps(fakeDb({ lab_runs: { error: { code: "57014", message: "timeout" } }, assignment_quizzes: { throws: true }, feature_flags: { data: [{ key: "testing_lab" }] } }), { superAdmin: false });
    const by = Object.fromEntries(r.steps.map((s) => [s.id, s]));
    expect(by["lab-work"]!.state).toBe("unknown");
    expect(by["lecture-tasks"]!.state).toBe("unknown");
    expect(r.waiting).toBe(0);
  });
  it("non Super Admins get plain words only: no file names, tables or SQL", async () => {
    const r = await loadPendingSteps(fakeDb({}), { superAdmin: false });
    const text = JSON.stringify(r);
    expect(text).not.toMatch(/\.sql|clinic_|lab_runs|assignment_quizzes|feature_flags|select|alter|table|column/i);
    for (const s of r.steps) expect(s.turnsOn.length).toBeGreaterThan(10);
  });
});
