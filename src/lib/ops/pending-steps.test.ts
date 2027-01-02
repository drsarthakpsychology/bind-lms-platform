import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { CANNOT_CHECK, STEPS, combine, isMissing, loadPendingSteps, type ProbeDb } from "./pending-steps";
import { stepsSummary } from "./pending-steps-words";

/**
 * The columns each table has once every step is pasted, read from the real
 * step files where they add them, so a probe that names a column the step
 * never makes (assignment_quizzes has no "id") fails here as it would live.
 */
const SCHEMA: Record<string, string[]> = {
  clinic_sessions: ["id", "sort", "recording_lesson_id", "tracking_started_at", "tracking_started_by", "tracking_stopped_at", "tracking_stopped_by"],
  clinic_attendance: ["id", "session_id", "on_time", "on_time_by", "on_time_at", "mode", "online_mark_id"],
  clinic_online_requests: ["id"],
  clinic_online_marks: ["id"],
  clinic_teams: ["id"],
  clinic_team_members: ["team_id", "user_id"],
  clinic_day_requests: ["id"],
  lab_runs: ["id"],
  clinic_phone_sharing: ["user_id", "told_at", "asked_doubt"],
  clinic_team_updates: ["id"],
  clinic_team_replies: ["id"],
  clinic_day_taps: ["day", "user_id", "reached_mark"],
  clinic_opd_assignments: ["id", "reminded_at"],
  submission_decisions: ["id"],
  doubt_notes: ["id"],
  doubt_closings: ["id"],
  crm_contacts: ["email", "came_from", "lost_reason", "lost_at"],
  crm_colleges: ["id"],
  crm_college_notes: ["id"],
  clinic_session_leaves: ["session_id", "user_id"],
  clinic_leave_backs: ["left_at"],
  admin_today_later: ["item_key"],
  notice_holds: ["id"],
  live_marks: ["scope"],
  message_schedule: ["id"],
  weekly_points_v2: ["week"],
  answer_weeks: ["user_id", "week", "item", "mended_on"],
  clinic_opd_settings: ["cohort_id", "opd_papers_first", "reflections_on"],
  clinic_reflections: ["id", "case_id"],
  clinic_opd_info: ["id"],
  clinic_partner_asks: ["id"],
  clinic_session_questions: ["session_id"],
  feature_flags: ["key", "status", "enabled"],
  assignment_quizzes: ["assignment_id", "questions", "updated_at", "updated_by"],
  assignments: ["id", "lesson_id", "title", "is_required", "objectives", "prompts", "max_marks", "resubmit"],
  clinic_timetable_slots: ["id", "skip_dates"],
  site_facts: ["key"],
  lecture_files: ["storage_key"],
  student_words: ["id"],
  parent_age_answers: ["user_id"],
  parent_consents: ["id"],
  site_photos: ["id", "people", "shown", "hidden_at", "hidden_for"],
  _migrations_applied: ["name"],
};

type Opts = { dropTables?: string[]; dropColumns?: string[]; rows?: Record<string, unknown[]>; fail?: Record<string, "error" | "throw"> };

/** A stand-in database that knows tables and columns, and answers like PostgREST. */
function fakeDb(o: Opts = {}): ProbeDb {
  return {
    from(table: string) {
      return {
        select(cols: string) {
          const run = () => {
            if (o.fail?.[table] === "throw") throw new Error("down");
            if (o.fail?.[table] === "error") return { data: null, error: { code: "57014", message: "canceling statement due to statement timeout" } };
            if (!SCHEMA[table] || o.dropTables?.includes(table)) return { data: null, error: { code: "PGRST205", message: `Could not find the table 'public.${table}' in the schema cache` } };
            for (const c of cols.split(",").map((x) => x.trim())) {
              if (!SCHEMA[table]!.includes(c) || o.dropColumns?.includes(`${table}.${c}`)) return { data: null, error: { code: "42703", message: `column ${table}.${c} does not exist` } };
            }
            return { data: o.rows?.[table] ?? [{}], error: null };
          };
          const q = {
            eq: () => q,
            limit: (n: number) => {
              expect(n).toBe(1);
              return q;
            },
            then: (ok: (v: unknown) => unknown, bad?: (e: unknown) => unknown) => new Promise((res) => res(run())).then(ok, bad),
          };
          return q as never;
        },
      };
    },
  };
}

const flagRow = { rows: { feature_flags: [{ key: "testing_lab" }] } };

describe("the probes match the real step files", () => {
  const dir = join(process.cwd(), "supabase/migrations_pending");
  for (const s of STEPS) {
    it(`${s.id}: its file exists and makes what is probed`, () => {
      const sql = readFileSync(join(dir, s.file), "utf8");
      for (const p of s.probes) {
        if ("needRow" in p) {
          expect(sql).toContain(`'${p.eq[1]}'`);
          continue;
        }
        expect(sql).toMatch(new RegExp(`public\\.${p.table}\\b`));
        for (const c of p.columns.split(",").map((x) => x.trim())) expect(sql).toMatch(new RegExp(`\\b${c}\\b`));
      }
    });
  }
});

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
  it("everything pasted: every checkable step is done; the rest honestly cannot be checked", async () => {
    const r = await loadPendingSteps(fakeDb(flagRow), { superAdmin: false, now: 0 });
    expect(r.waiting).toBe(0);
    for (const s of r.steps) expect(s.state).toBe(s.canCheck ? "applied" : "unknown");
    const by = Object.fromEntries(r.steps.map((s) => [s.id, s]));
    expect(by["lecture-tasks"]!.state).toBe("applied");
    expect(by["skip-dates"]!.state).toBe("applied");
    expect(by["phone-abroad"]).toMatchObject({ state: "unknown", canCheck: false, note: CANNOT_CHECK });
    expect(by["roll-number-delete"]).toMatchObject({ state: "unknown", canCheck: false });
    expect(r.checkedAt).toBe("1970-01-01T00:00:00.000Z");
  });
  it("a missing column, a missing table and a missing row each mean waiting", async () => {
    const r = await loadPendingSteps(fakeDb({ dropColumns: ["clinic_attendance.on_time", "clinic_timetable_slots.skip_dates"], dropTables: ["clinic_day_requests", "assignment_quizzes"], rows: { feature_flags: [] } }), { superAdmin: true });
    const by = Object.fromEntries(r.steps.map((s) => [s.id, s]));
    expect(by.attendance!.state).toBe("waiting");
    expect(by["opd-teams"]!.state).toBe("waiting");
    expect(by["testing-lab"]!.state).toBe("waiting");
    expect(by["lecture-tasks"]!.state).toBe("waiting");
    expect(by["skip-dates"]!.state).toBe("waiting");
    expect(by["lab-work"]!.state).toBe("applied");
    expect(by.attendance!.file).toBe("2026_12_06_attendance_tracking.sql");
    expect(r.waiting).toBe(5);
  });
  it("lecture tasks half pasted (the new table but not the new task columns) is still waiting", async () => {
    const r = await loadPendingSteps(fakeDb({ ...flagRow, dropColumns: ["assignments.is_required"] }), { superAdmin: false });
    expect(r.steps.find((s) => s.id === "lecture-tasks")!.state).toBe("waiting");
  });
  it("a check that fails for another reason says unknown, never waiting or applied", async () => {
    const r = await loadPendingSteps(fakeDb({ ...flagRow, fail: { lab_runs: "error", assignment_quizzes: "throw" } }), { superAdmin: false });
    const by = Object.fromEntries(r.steps.map((s) => [s.id, s]));
    expect(by["lab-work"]).toMatchObject({ state: "unknown", canCheck: true });
    expect(by["lecture-tasks"]!.state).toBe("unknown");
    expect(r.waiting).toBe(0);
  });
  it("non Super Admins get plain words only: no file names, tables or SQL", async () => {
    const r = await loadPendingSteps(fakeDb(), { superAdmin: false });
    const text = JSON.stringify(r);
    expect(text).not.toMatch(/\.sql|clinic_|lab_runs|assignment_quizzes|feature_flags|skip_dates|profiles|protect_roll|select|alter|table|column|constraint|trigger/i);
    for (const s of r.steps) expect(s.turnsOn.length).toBeGreaterThan(10);
    expect(text).not.toMatch(/[–—]/);
  });
});

describe("stepsSummary", () => {
  it("names what is waiting, what failed and what cannot be checked", () => {
    expect(stepsSummary([{ state: "applied", canCheck: true }])).toBe("Every update is in. Nothing is waiting.");
    expect(stepsSummary([{ state: "waiting", canCheck: true }, { state: "unknown", canCheck: false }])).toBe("1 update is waiting to be pasted. The parts they turn on stay off until then. One update cannot be checked from here.");
    expect(stepsSummary([{ state: "unknown", canCheck: true }])).toMatch(/could not be checked just now/);
  });
});
