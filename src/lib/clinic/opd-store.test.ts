import { describe, expect, it } from "vitest";
import { checkPlan } from "./engine/check";
import { planOpd, validateInput } from "./engine/plan";
import {
  applyArgs,
  buildEngineInput,
  decideRun,
  durationDays,
  endDateFor,
  eventsFromChanges,
  paperDueOn,
  paperKey,
  paperState,
  periodKey,
  planningEnd,
  recentAutoMoves,
  recentlyFreed,
  rulesFromSettings,
  seedOf,
  sessionsFor,
  startDateFor,
  statusFor,
  violationRows,
  type OpdBundle,
  type OpdEventRow,
  type OpdSettingsRow,
  type OpdStudentRow,
} from "./opd-store";

const C = "11111111-1111-1111-1111-111111111111";
const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
const D = "00000000-0000-0000-0000-00000000000d";
// Mon 4 Jan 2027, 10:00 India time.
const NOW = Date.parse("2027-01-04T04:30:00Z");

const settings = (over: Partial<OpdSettingsRow> = {}): OpdSettingsRow => ({
  cohort_id: C,
  seats: { "1": { morning: 2, evening: 1 }, "2": { morning: 2 }, "3": { morning: 2 }, "4": { morning: 2 }, "5": { morning: 2 }, "6": { morning: 2 }, "0": { morning: 5 } },
  start_date: "2027-01-04",
  end_date: "2027-02-27",
  holidays: ["2027-01-26"],
  engine_mode: "auto",
  hold_days: 2,
  notice_days: 2,
  change_budget: 2,
  min_gain_days: 2,
  max_per_week: 6,
  bump: "high_only",
  expected_cases_per_visit: "1.00",
  engine_seed: "123456789",
  plan_version: 4,
  dirty_at: null,
  last_applied_hash: null,
  ...over,
});

const profile = (user_id: string, over: Partial<OpdStudentRow> = {}): OpdStudentRow => ({
  user_id,
  status: "active",
  duration_key: "1m",
  duration_weeks: null,
  shift: "morning",
  start_override: null,
  end_override: null,
  ...over,
});

const bundle = (over: Partial<OpdBundle> = {}): OpdBundle => ({
  cohortId: C,
  settings: settings(),
  startRules: [{ duration_key: "3m", start_date: "2027-01-18" }],
  members: [
    { user_id: A, added_at: "2026-12-01T00:00:00Z" },
    { user_id: B, added_at: "2026-12-01T00:00:00Z", batch: "evening" },
    { user_id: D, added_at: "2026-12-01T00:00:00Z" },
  ],
  profiles: [profile(A), profile(B, { duration_key: "3m", shift: null })],
  staff: [{ user_id: A, priority: "high", cases_per_visit_override: null, note: "staff only" }],
  away: [{ user_id: A, date: "2027-01-08", kind: "away" }],
  leave: { [A]: ["2027-01-09", "2027-01-09"] },
  quotas: [
    { user_id: A, base: 7, extras: 0 },
    { user_id: B, base: 7, extras: 1 },
  ],
  assignments: [
    { id: "a1", user_id: A, date: "2027-01-12", batch: "morning", origin: "legacy", pinned: false },
    { id: "a2", user_id: A, date: "2027-01-12", batch: "evening", origin: "engine", pinned: false },
    { id: "b1", user_id: B, date: "2027-01-19", batch: "evening", origin: "admin", pinned: false },
    { id: "old", user_id: A, date: "2026-12-20", batch: "morning", origin: "legacy", pinned: false },
    { id: "x1", user_id: "someone-else", date: "2027-01-13", batch: "morning", origin: "legacy", pinned: false },
  ],
  logs: [],
  records: [
    { user_id: A, source: "offline", completion: "verified" },
    { user_id: A, source: "opd", completion: "completed" },
    { user_id: A, source: "opd", completion: "void" },
  ],
  attended: new Set(),
  events: [],
  cancelled: [{ date: "2027-01-15", batch: "morning" }],
  teams: {},
  ...over,
});

describe("small mappings", () => {
  it("internship length in days", () => {
    expect([durationDays("1m", null), durationDays("2m", null), durationDays("3m", null)]).toEqual([30, 60, 90]);
    expect(durationDays("other", 5)).toBe(35);
    expect(durationDays("other", null)).toBeNull();
    expect(durationDays(null, 4)).toBeNull();
  });

  it("start date: override, then the rule for the length, then the cohort start, never before joining", () => {
    const rules = [{ duration_key: "3m" as const, start_date: "2027-01-18" }];
    expect(startDateFor(profile(A, { duration_key: "3m" }), rules, "2027-01-04", "2026-12-01")).toBe("2027-01-18");
    expect(startDateFor(profile(A, { duration_key: "1m" }), rules, "2027-01-04", "2026-12-01")).toBe("2027-01-04");
    expect(startDateFor(profile(A, { start_override: "2027-02-01", duration_key: "3m" }), rules, "2027-01-04", "2026-12-01")).toBe("2027-02-01");
    expect(startDateFor(null, rules, "2027-01-04", "2027-01-10")).toBe("2027-01-10");
    expect(startDateFor(null, rules, null, "2027-01-10")).toBe("2027-01-10");
  });

  it("end date: override, else start plus the length less a day, else unknown", () => {
    expect(endDateFor(profile(A), "2027-01-04")).toBe("2027-02-02");
    expect(endDateFor(profile(A, { end_override: "2027-01-20" }), "2027-01-04")).toBe("2027-01-20");
    expect(endDateFor(profile(A, { duration_key: null }), "2027-01-04")).toBeNull();
    expect(endDateFor(null, "2027-01-04")).toBeNull();
  });

  it("status: needs details when the time of day is missing (the length is the admin's); admin statuses win", () => {
    expect(statusFor(profile(A), null)).toBe("active");
    expect(statusFor(profile(A, { shift: null }), null)).toBe("needs_details");
    expect(statusFor(profile(A, { shift: null }), "morning")).toBe("active");
    expect(statusFor(profile(A, { duration_key: null }), "morning")).toBe("active");
    expect(statusFor(profile(A, { status: "on_hold", duration_key: null }), null)).toBe("on_hold");
    expect(statusFor(null, "morning")).toBe("active");
    expect(statusFor(null, null)).toBe("needs_details");
  });

  it("rules and seed from the settings row (numeric and bigint may come back as strings)", () => {
    const r = rulesFromSettings(settings());
    expect(r).toEqual({ holdDays: 2, noticeDays: 2, changeBudget: 2, minGainDays: 2, expectedCasesPerVisit: 1, maxPerWeek: 6, bump: "high_only", cohortEnd: "2027-02-27" });
    expect(seedOf(settings())).toBe(123456789);
    expect(seedOf(settings({ engine_seed: 7 }))).toBe(7);
  });

  it("sessions: Monday to Saturday only, holidays and cancelled sent closed, unknown times of day left out", () => {
    const s = sessionsFor({ seats: settings().seats, holidays: ["2027-01-05"], cancelled: [{ date: "2027-01-06", batch: "morning" }], from: "2027-01-03", to: "2027-01-06" });
    expect(s).toEqual([
      { date: "2027-01-04", batch: "morning", seats: 2, open: true },
      { date: "2027-01-04", batch: "evening", seats: 1, open: true },
      { date: "2027-01-05", batch: "morning", seats: 2, open: false, closedReason: "holiday" },
      { date: "2027-01-06", batch: "morning", seats: 2, open: false, closedReason: "cancelled" },
    ]);
    expect(sessionsFor({ seats: {}, holidays: [], cancelled: [], from: "2027-01-06", to: "2027-01-01" })).toEqual([]);
  });

  it("planning runs to the cohort end, else the latest student end, else 26 weeks", () => {
    expect(planningEnd("2027-01-04", "2027-02-27", [])).toBe("2027-02-27");
    expect(planningEnd("2027-01-04", null, [null, "2027-03-01", "2027-02-01"])).toBe("2027-03-01");
    expect(planningEnd("2027-01-04", null, [null])).toBe("2027-07-05");
    expect(planningEnd("2027-01-04", "2026-12-01", [])).toBe("2027-01-04");
  });
});

describe("history: weekly change limit and the 48 hour rule", () => {
  const ev = (over: Partial<OpdEventRow>): OpdEventRow => ({ user_id: A, entity: "assignment", action: "moved", auto: true, counts_to_budget: true, from_date: "2027-01-12", created_at: "2027-01-03T00:00:00Z", ...over });
  const events = [
    ev({}),
    ev({ created_at: "2026-12-27T00:00:00Z" }), // more than 7 days ago
    ev({ counts_to_budget: false }),
    ev({ auto: false }),
    ev({ user_id: B }),
    ev({ action: "removed", from_date: "2027-01-07", counts_to_budget: false, created_at: "2027-01-03T12:00:00Z" }),
    ev({ action: "removed", from_date: "2027-01-02", created_at: "2027-01-01T00:00:00Z" }), // more than 48 hours ago
    ev({ action: "added", from_date: null }),
  ];
  it("counts only automatic moves that used the limit in the last 7 days", () => {
    expect(recentAutoMoves(events, A, NOW)).toBe(3);
  });
  it("lists dates freed by automatic runs in the last 48 hours", () => {
    expect(recentlyFreed(events, A, NOW)).toEqual(["2027-01-07", "2027-01-12"]);
  });
});

describe("buildEngineInput", () => {
  const input = buildEngineInput(bundle(), NOW);

  it("passes the engine's own input check (no duplicates)", () => {
    expect(() => validateInput(input)).not.toThrow();
    expect(input.today).toBe("2027-01-04");
    expect(input.seed).toBe(123456789);
  });

  it("maps each member once, in a stable order, with the right numbers", () => {
    expect(input.students.map((s) => s.userId)).toEqual([A, B, D]);
    const [a, b, d] = input.students;
    expect(a).toMatchObject({ status: "active", priority: "high", shift: "morning", startDate: "2027-01-04", endDate: "2027-02-02", away: ["2027-01-08"], leave: ["2027-01-09"], required: 7, done: 2, inFlight: 0 });
    // B: 3 months starts on the rule date; shift from the older pick; quota with extras.
    expect(b).toMatchObject({ status: "active", shift: "evening", startDate: "2027-01-18", endDate: "2027-04-17", required: 8, done: 0 });
    // D: no profile and no quota: needs details, and required is not a number (the engine will not plan them).
    expect(d.status).toBe("needs_details");
    expect(Number.isNaN(d.required)).toBe(true);
  });

  it("keeps days of this week on, drops other people's and a second day on the same date, and marks admin days", () => {
    expect(input.current.map((d) => d.id)).toEqual(["a1", "b1"]);
    expect(input.current.find((d) => d.id === "b1")?.origin).toBe("admin");
  });

  it("counts attended visits with no log yet as cases in flight", () => {
    const inp = buildEngineInput(bundle({ attended: new Set(["a1"]) }), NOW);
    expect(inp.current.find((d) => d.id === "a1")).toMatchObject({ attended: true, logged: false });
    expect(inp.students[0].inFlight).toBe(1);
    const logged = buildEngineInput(bundle({ attended: new Set(["a1"]), logs: [{ assignment_id: "a1", user_id: A, cases: 2, absent: false }] }), NOW);
    expect(logged.current.find((d) => d.id === "a1")).toMatchObject({ attended: false, logged: true });
    expect(logged.students[0].inFlight).toBe(0);
    // Real average after a logged visit: 2 cases done in 1 visit.
    expect(logged.students[0].expectedCasesPerVisit).toBe(2);
  });

  it("takes priority and an admin's cases per visit from the staff-only row; no row means Normal", () => {
    expect(input.students.map((s) => s.priority)).toEqual(["high", "normal", "normal"]);
    const inp = buildEngineInput(bundle({ staff: [{ user_id: B, priority: "low", cases_per_visit_override: "1.50" }] }), NOW);
    expect(inp.students.map((s) => s.priority)).toEqual(["normal", "low", "normal"]);
    expect(inp.students[1].expectedCasesPerVisit).toBe(1.5);
  });

  it("sends the sessions from this Monday to the cohort end, holidays closed, the cancelled list deduplicated", () => {
    expect(input.sessions[0]).toEqual({ date: "2027-01-04", batch: "morning", seats: 2, open: true });
    expect(input.sessions.at(-1)?.date).toBe("2027-02-27");
    expect(input.sessions.some((s) => s.date === "2027-01-10")).toBe(false); // Sunday, even with seats set
    expect(input.sessions.find((s) => s.date === "2027-01-26")).toMatchObject({ open: false, closedReason: "holiday" });
    expect(buildEngineInput(bundle({ cancelled: [{ date: "2027-01-15", batch: "morning" }, { date: "2027-01-15", batch: "morning" }] }), NOW).cancelled).toEqual([{ date: "2027-01-15", batch: "morning" }]);
  });
});

describe("engine output to the database function", () => {
  const input = buildEngineInput(bundle(), NOW);
  const out = planOpd(input);
  const violations = checkPlan(input, out);

  it("a plan built from rows passes the checker", () => {
    expect(violations).toEqual([]);
    expect(out.cannotPlan.map((c) => c.userId)).toEqual([D]);
  });

  it("apply arguments match the SQL function and carry one history row per change", () => {
    const args = applyArgs(out, { cohortId: C, version: 4, runId: "run-1", actor: null, dirtySeen: null });
    expect(args.p_origin).toBe("engine");
    expect(args.p_version).toBe(4);
    expect(args.p_input_hash).toBe(out.inputHash);
    expect(args.p_delete).toEqual(out.apply.deleteIds);
    expect(args.p_insert).toEqual(out.apply.inserts.map((i) => ({ user_id: i.userId, date: i.date, batch: i.batch })));
    expect(args.p_events).toHaveLength(out.changes.length);
    expect(args.p_insert.length).toBeGreaterThan(0);
    for (const e of args.p_events) expect(e.auto).toBe(true);
  });

  it("history rows: removed keeps the old row id; moved keeps it in facts and links the new row by date", () => {
    const [moved, removed, added] = eventsFromChanges([
      { kind: "moved", userId: A, code: "pulled_forward", from: { id: "a1", date: "2027-01-12", batch: "morning" }, to: { date: "2027-01-07", batch: "morning" }, forced: false, countsToBudget: true, reason: "x", facts: { gainDays: 5 } },
      { kind: "removed", userId: A, code: "released_done", from: { id: "a9", date: "2027-01-13", batch: "morning" }, to: null, forced: false, countsToBudget: false, reason: "y".repeat(600), facts: {} },
      { kind: "added", userId: B, code: "added_need", from: null, to: { date: "2027-01-20", batch: "evening" }, forced: false, countsToBudget: false, reason: "z", facts: {} },
    ]);
    expect(moved).toMatchObject({ action: "moved", assignment_id: null, from_date: "2027-01-12", to_date: "2027-01-07", counts_to_budget: true, facts: { gainDays: 5, fromId: "a1" } });
    expect(removed).toMatchObject({ action: "removed", assignment_id: "a9", to_date: null });
    expect(removed.reason).toHaveLength(500);
    expect(added).toMatchObject({ action: "added", from_date: null, to_batch: "evening" });
  });

  it("decides: refused on any broken rule, noop on the same hash or no change, else propose or apply", () => {
    const v = [{ rule: "seats", userId: A, date: "2027-01-05", batch: "morning" as const, text: "Over seats." }];
    expect(decideRun("auto", null, out, v)).toEqual({ kind: "refused", violations: v });
    expect(decideRun("auto", out.inputHash, out, [])).toEqual({ kind: "noop" });
    expect(decideRun("review", null, out, [])).toEqual({ kind: "propose" });
    expect(decideRun("auto", "other", out, [])).toEqual({ kind: "apply" });
    expect(decideRun("auto", null, { ...out, changes: [], apply: { deleteIds: [], inserts: [] } }, [])).toEqual({ kind: "noop" });
  });

  it("violations for the admin carry the student's name", () => {
    expect(violationRows([{ rule: "seats", userId: A, date: "2027-01-05", text: "Over seats." }, { rule: "apply", text: "x" }], (id) => (id === A ? "Asha" : null))).toEqual([
      { rule: "seats", userId: A, name: "Asha", date: "2027-01-05", batch: null, text: "Over seats." },
      { rule: "apply", userId: null, name: null, date: null, batch: null, text: "x" },
    ]);
  });
});

describe("papers and reminder emails", () => {
  it("period key: one per every-days block since 1 Jan 2026, never negative", () => {
    expect(periodKey("2026-01-01", 3)).toBe(0);
    expect(periodKey("2026-01-03", 3)).toBe(0);
    expect(periodKey("2026-01-04", 3)).toBe(1);
    expect(periodKey("2025-12-01", 3)).toBe(0);
    expect(periodKey("2026-01-04", 0)).toBe(3);
  });

  it("paper due dates: visit plus grace, offline entry plus offline days", () => {
    const s = { doc_grace_days: 2, offline_doc_days: 14 };
    expect(paperDueOn("opd", "2027-01-04", s)).toBe("2027-01-06");
    expect(paperDueOn("offline", "2027-01-04", s)).toBe("2027-01-18");
  });

  it("paper state: newest live version wins; otherwise pending until the due day ends, then overdue", () => {
    expect(paperState([], "2027-01-06", "2027-01-06")).toBe("pending");
    expect(paperState([], "2027-01-06", "2027-01-07")).toBe("overdue");
    expect(paperState([], null, "2030-01-01")).toBe("pending");
    expect(paperState([{ status: "uploading", version: 1 }], "2027-01-06", "2027-01-07")).toBe("overdue");
    expect(paperState([{ status: "superseded", version: 1 }, { status: "approved", version: 2 }], null, "2027-01-07")).toBe("approved");
    expect(paperState([{ status: "changes_requested", version: 1 }, { status: "uploading", version: 2 }], null, "2027-01-07")).toBe("changes_requested");
  });

  it("paper key matches the database check (private prefix, ids only)", () => {
    const id = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";
    const key = paperKey(C, A, id, id);
    expect(key).toMatch(/^opd-papers\/[0-9a-f-]{36}\/[0-9a-f-]{36}\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.pdf$/);
  });
});
