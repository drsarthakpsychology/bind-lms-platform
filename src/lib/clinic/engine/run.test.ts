import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null, sandboxRecipients: async (ids: string[]) => ids }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: async () => 0 }));
vi.mock("@/lib/app-api/push", () => ({ queuePush: () => undefined }));
vi.mock("@/lib/notify/send", () => ({ batchIdFor: (k: string) => `batch:${k}`, sendNotifications: async () => ({ error: null, created: 0 }) }));
// The checker can be made to refuse a plan (a planner bug) for the gate tests.
const gate = vi.hoisted(() => ({ refuse: false }));
vi.mock("./check", async (orig) => {
  const real = await orig<typeof import("./check")>();
  return { ...real, checkPlan: (...a: Parameters<typeof real.checkPlan>) => (gate.refuse ? [{ rule: "Seats", userId: a[1].apply.inserts[0]?.userId, date: a[1].apply.inserts[0]?.date, batch: a[1].apply.inserts[0]?.batch, text: "Too many people in the session." }] : real.checkPlan(...a)) };
});

import type { NotifyInput, NotifyReport } from "@/lib/notify/send";
import type { TestDb } from "@/lib/app-api/test-db";
import { ADMIN, COHORT, runningKeyHook, seedOpd, sid, withApply, type ApplyCall, type SeedOpts } from "./server-testkit";
import { applyProposal, dirtyDue, discardProposal, impossibleDays, runOpdCron, runPlanner, weeklyDue, type PlanDeps } from "./run";
import { sendScheduleNotices } from "./notify";
import { loadCohort } from "./load";
import { instant } from "../time";

/** Monday 14 Dec 2026, 09:00 India time. */
const NOW = instant("2026-12-14", "09:00");
const TODAY = "2026-12-14";
type Row = Record<string, unknown>;

let db: TestDb & { rpc?: (fn: string, a?: Record<string, unknown>) => Promise<{ data: unknown; error: { code?: string; message?: string } | null }> };
let calls: ApplyCall[];
let sent: NotifyInput[];
let deps: PlanDeps;

function setup(o: SeedOpts = {}, now = NOW) {
  db = seedOpd(o);
  runningKeyHook(db);
  calls = [];
  withApply(db, TODAY, calls);
  sent = [];
  deps = { db, now, notify: async (i) => (sent.push(i), { error: null, created: i.userIds.length, emailed: 0, emailFailed: 0, batchId: i.batchId ?? null }) as NotifyReport };
}
const T = () => db.tables as Record<string, Row[]>;
const days = () => T().clinic_opd_assignments!.filter((a) => a.state === "published");
const runs = () => T().clinic_opd_runs!;

beforeEach(() => {
  gate.refuse = false;
  setup();
});

describe("planner run: auto", () => {
  it("plans, writes through the database function, records history and tells each student once", async () => {
    const r = await runPlanner(deps, COHORT, { trigger: "manual", actor: ADMIN });
    expect(r.status).toBe("applied");
    expect(calls).toHaveLength(1);
    // 3 students x 4 cases at 2 a visit: 2 visits each, none sooner than the notice days.
    expect(days()).toHaveLength(6);
    expect(days().every((d) => String(d.date) >= "2026-12-16" && d.origin === "engine")).toBe(true);
    expect(runs()[0]!.status).toBe("applied");
    expect(T().clinic_opd_settings![0]!.plan_version).toBe(1);
    expect(T().clinic_opd_events!.filter((e) => e.action === "added")).toHaveLength(6);
    // One notice per student for the whole run, then every event is stamped as told.
    expect(sent.map((s) => s.userIds[0]).sort()).toEqual([sid(0), sid(1), sid(2)]);
    expect(sent.every((s) => !/[\u2013\u2014]/.test(s.html))).toBe(true);
    expect(T().clinic_opd_events!.every((e) => e.notified_at)).toBe(true);
  });

  it("skips a run when the facts equal the last applied run (no write, no notice, no run row)", async () => {
    await runPlanner(deps, COHORT, { trigger: "manual", actor: ADMIN });
    const before = { calls: calls.length, runs: runs().length, sent: sent.length };
    const r = await runPlanner(deps, COHORT, { trigger: "dirty", actor: null });
    expect(r.status).toBe("skipped");
    expect({ calls: calls.length, runs: runs().length, sent: sent.length }).toEqual(before);
    // "Plan now" with nothing new: recorded as nothing to do.
    const m = await runPlanner(deps, COHORT, { trigger: "manual", actor: ADMIN });
    expect(m.status).toBe("noop");
    expect(calls.length).toBe(before.calls);
  });

  it("a change marked while the plan is written is planned on the next run, not skipped", async () => {
    // During the write: an admin raises a quota and the cohort is marked (after the planner read the facts).
    const real = db.rpc!;
    db.rpc = async (fn, a) => {
      T().clinic_case_quotas![0]!.base = 10;
      T().clinic_opd_settings![0]!.dirty_at = new Date(NOW).toISOString();
      T().clinic_opd_settings![0]!.dirty_reasons = ["quota"];
      return real(fn, a);
    };
    expect((await runPlanner(deps, COHORT, { trigger: "manual", actor: ADMIN })).status).toBe("applied");
    db.rpc = real;
    expect(T().clinic_opd_settings![0]!.dirty_at).toBeTruthy();
    const next = await runPlanner(deps, COHORT, { trigger: "dirty", actor: null });
    expect(next.status).toBe("applied");
    expect(days().filter((d) => d.user_id === sid(0)).length).toBeGreaterThan(2);
  });

  it("refuses to start while another run of the cohort is running", async () => {
    T().clinic_opd_runs!.push({ id: "r-busy", cohort_id: COHORT, status: "running", running_key: COHORT, started_at: new Date(NOW - 60_000).toISOString() });
    expect((await runPlanner(deps, COHORT, { trigger: "manual", actor: ADMIN })).status).toBe("busy");
    expect(calls).toHaveLength(0);
  });

  it("takes over a run stuck as running for more than 5 minutes", async () => {
    T().clinic_opd_runs!.push({ id: "r-old", cohort_id: COHORT, status: "running", running_key: COHORT, started_at: new Date(NOW - 10 * 60_000).toISOString() });
    expect((await runPlanner(deps, COHORT, { trigger: "manual", actor: ADMIN })).status).toBe("applied");
    expect(runs().find((r) => r.id === "r-old")!.status).toBe("failed");
  });
});

describe("planner run: the gate", () => {
  it("a plan the checker refuses writes nothing, keeps the days, stores the broken rules and alerts the Super Admin", async () => {
    T().clinic_opd_assignments!.push({ id: "kept-1", cohort_id: COHORT, user_id: sid(0), date: "2026-12-19", batch: "morning", state: "published", origin: "admin", pinned: true });
    // A kept day that can no longer happen: approved leave that day.
    T().clinic_sessions!.push({ id: "ses-1", cohort_ids: [COHORT], date: "2026-12-19", start_time: "11:00:00", end_time: "14:00:00", kind: "opd_morning", title: "OPD", status: "scheduled" });
    T().clinic_leave_requests!.push({ id: "lv-1", cohort_id: COHORT, user_id: sid(0), kind: "leave", session_ids: ["ses-1"], status: "approved" });
    gate.refuse = true;
    const r = await runPlanner(deps, COHORT, { trigger: "weekly", actor: null, record: true });
    expect(r.status).toBe("refused");
    expect(calls).toHaveLength(0);
    expect(days().map((d) => d.id)).toEqual(["kept-1"]);
    expect(T().clinic_opd_events ?? []).toHaveLength(0);
    const run = runs()[0]!;
    expect(run.status).toBe("refused");
    expect((run.violations as Row[])[0]).toMatchObject({ rule: "Seats", text: "Too many people in the session." });
    expect(((run.summary as Row).needsFix as Row[])[0]).toMatchObject({ userId: sid(0), date: "2026-12-19", text: "On approved leave that day" });
    // One alert, to the Super Admin only, naming the student, the date and the rule, and the day to fix.
    expect(sent).toHaveLength(1);
    expect(sent[0]!.userIds).toEqual([ADMIN]);
    expect(sent[0]!.html).toContain("Student ");
    expect(sent[0]!.html).toContain("Seats: Too many people in the session.");
    expect(sent[0]!.html).toContain("Sat 19 Dec, morning: On approved leave that day");
    expect(run.alerted_at).toBeTruthy();
    // The same facts again: not planned and not alerted again until something changes.
    expect((await runPlanner(deps, COHORT, { trigger: "dirty", actor: null })).status).toBe("skipped");
    expect(sent).toHaveLength(1);
  });

  it("a plan the database refuses (a session over its seats) writes nothing and alerts", async () => {
    db.rpc = async () => ({ data: { ok: false, status: "over_seats", sessions: [{ date: "2026-12-16", batch: "morning", used: 3, seats: 2 }] }, error: null });
    const r = await runPlanner(deps, COHORT, { trigger: "manual", actor: ADMIN });
    expect(r.status).toBe("refused");
    expect(days()).toHaveLength(0);
    expect(r.violations?.[0]).toMatchObject({ rule: "A session would be over its seats", date: "2026-12-16", text: "3 people for 2 seats." });
    expect(sent).toHaveLength(1);
    expect(sent[0]!.userIds).toEqual([ADMIN]);
  });

  it("a stale version (an admin edit while planning) writes nothing and plans again later", async () => {
    db.rpc = async () => ({ data: { ok: false, status: "stale", version: 3 }, error: null });
    expect((await runPlanner(deps, COHORT, { trigger: "dirty", actor: null })).status).toBe("stale");
    expect(days()).toHaveLength(0);
    expect(sent).toHaveLength(0);
  });

  it("a student whose case requirement is missing keeps their days and is never planned as zero", async () => {
    setup({ quota: null });
    T().clinic_opd_assignments!.push({ id: "old-1", cohort_id: COHORT, user_id: sid(1), date: "2026-12-21", batch: "evening", state: "published", origin: "legacy", pinned: false });
    const loaded = await loadCohort(db, COHORT, NOW);
    expect(loaded!.input.students.every((s) => Number.isNaN(s.required))).toBe(true);
    const r = await runPlanner(deps, COHORT, { trigger: "manual", actor: ADMIN });
    expect(["noop", "applied"]).toContain(r.status);
    expect(days().map((d) => d.id)).toEqual(["old-1"]);
    expect((runs()[0]!.summary as { cannotPlan: unknown[] }).cannotPlan).toHaveLength(3);
  });
});

describe("planner run: Show me first", () => {
  beforeEach(() => setup({ settings: { engine_mode: "review" } }));

  it("stores the proposal without writing; Apply writes it once; a second Apply does nothing", async () => {
    const r = await runPlanner(deps, COHORT, { trigger: "weekly", actor: null, record: true });
    expect(r.status).toBe("proposed");
    expect(calls).toHaveLength(0);
    expect(days()).toHaveLength(0);
    expect(sent).toHaveLength(0);
    const run = runs()[0]!;
    expect((run.proposal as { changes: unknown[] }).changes).toHaveLength(6);
    // The same facts: the waiting proposal is kept, not made again.
    expect((await runPlanner(deps, COHORT, { trigger: "dirty", actor: null })).status).toBe("skipped");
    expect(runs()).toHaveLength(1);

    const a = await applyProposal(deps, String(run.id), ADMIN);
    expect(a.status).toBe("applied");
    expect(days()).toHaveLength(6);
    expect(sent).toHaveLength(3);
    const again = await applyProposal(deps, String(run.id), ADMIN);
    expect(again.status).toBe("applied");
    expect(again.error).toBeTruthy();
    expect(calls).toHaveLength(1);
  });

  it("Apply after the days changed is refused as stale and writes nothing", async () => {
    await runPlanner(deps, COHORT, { trigger: "manual", actor: ADMIN });
    T().clinic_opd_settings![0]!.plan_version = 5;
    const a = await applyProposal(deps, String(runs()[0]!.id), ADMIN);
    expect(a.status).toBe("stale");
    expect(days()).toHaveLength(0);
  });

  it("Apply after the facts changed (a quota, or a change marked) is refused and writes nothing", async () => {
    await runPlanner(deps, COHORT, { trigger: "manual", actor: ADMIN });
    T().clinic_case_quotas![0]!.base = 10;
    const a = await applyProposal(deps, String(runs()[0]!.id), ADMIN);
    expect(a).toMatchObject({ status: "stale", error: "The facts changed since this plan was made. Plan again now." });
    expect(calls).toHaveLength(0);
    expect(days()).toHaveLength(0);

    setup({ settings: { engine_mode: "review" } });
    await runPlanner(deps, COHORT, { trigger: "manual", actor: ADMIN });
    T().clinic_opd_settings![0]!.dirty_at = new Date(NOW).toISOString();
    expect((await applyProposal(deps, String(runs()[0]!.id), ADMIN)).status).toBe("stale");
    expect(calls).toHaveLength(0);
  });

  it("Discard throws the proposal away", async () => {
    await runPlanner(deps, COHORT, { trigger: "manual", actor: ADMIN });
    expect((await discardProposal(db, String(runs()[0]!.id), ADMIN, NOW)).status).toBe("discarded");
    expect(runs()[0]!.status).toBe("discarded");
  });

  it("a newer proposal replaces the older one", async () => {
    await runPlanner(deps, COHORT, { trigger: "manual", actor: ADMIN });
    T().clinic_case_quotas![0]!.base = 8;
    await runPlanner(deps, COHORT, { trigger: "manual", actor: ADMIN });
    expect(runs().map((r) => r.status).sort()).toEqual(["discarded", "proposed"]);
  });
});

describe("planner run: off and before the database update", () => {
  it("does nothing while automatic planning is off", async () => {
    setup({ settings: { engine_mode: "off" } });
    expect((await runPlanner(deps, COHORT, { trigger: "manual", actor: ADMIN })).status).toBe("off");
    expect(runs()).toHaveLength(0);
  });

  it("quietly does nothing before the SQL: no planner columns, no new tables, no function", async () => {
    setup({ missing: ["clinic_opd_runs", "clinic_opd_events", "clinic_opd_students", "clinic_opd_student_staff", "clinic_opd_away", "clinic_opd_start_rules", "clinic_case_records", "clinic_case_papers"] });
    const s = T().clinic_opd_settings![0]!;
    for (const k of Object.keys(s)) if (!["cohort_id", "seats", "cases_per_visit", "start_date", "end_date", "late_minutes", "holidays", "freeze_days"].includes(k)) delete s[k];
    expect((await runPlanner(deps, COHORT, { trigger: "manual", actor: ADMIN })).status).toBe("not_ready");
    const cron = await runOpdCron(deps);
    expect(cron.runs).toHaveLength(0);
    expect(cron.note).toMatch(/not run yet/);
    expect(calls).toHaveLength(0);
  });

  it("a completed cohort is never planned", async () => {
    T().cohorts![0]!.completed_at = "2026-12-10T00:00:00Z";
    expect((await runPlanner(deps, COHORT, { trigger: "manual", actor: ADMIN })).status).toBe("completed");
  });
});

describe("loading one cohort", () => {
  it("reads only this cohort's days, de-duplicates them, and counts logged cases that have no records yet", async () => {
    const OTHER = "c0c0c0c0-0000-4000-8000-000000000002";
    T().clinic_opd_assignments!.push(
      { id: "a1", cohort_id: COHORT, user_id: sid(0), date: "2026-12-14", batch: "morning", state: "published", origin: "legacy", pinned: false },
      { id: "a2", cohort_id: COHORT, user_id: sid(0), date: "2026-12-17", batch: "morning", state: "published", origin: "legacy", pinned: false },
      { id: "a3", cohort_id: COHORT, user_id: sid(0), date: "2026-12-17", batch: "evening", state: "published", origin: "legacy", pinned: false },
      { id: "x1", cohort_id: OTHER, user_id: sid(0), date: "2026-12-18", batch: "morning", state: "published", origin: "legacy", pinned: false },
    );
    T().clinic_case_logs!.push({ id: "l1", assignment_id: "a1", user_id: sid(0), cohort_id: COHORT, date: "2026-12-14", cases: 3, absent: false });
    T().clinic_case_records!.push({ id: "r1", cohort_id: OTHER, user_id: sid(0), source: "offline", completion: "completed", assignment_id: null });
    const l = await loadCohort(db, COHORT, NOW);
    expect(l!.input.current.map((d) => d.id).sort()).toEqual(["a1", "a2"]);
    expect(l!.input.students.find((s) => s.userId === sid(0))!.done).toBe(3);
  });

  it("lists kept days that can no longer happen", async () => {
    const l = await loadCohort(db, COHORT, NOW);
    const input = { ...l!.input, rules: { ...l!.input.rules, cohortEnd: "2026-12-31" } };
    const out = impossibleDays(input, [
      { userId: sid(0), date: "2027-01-04", batch: "morning" },
      { userId: sid(0), date: "2026-12-20", batch: "morning" },
      { userId: sid(0), date: "2026-12-10", batch: "morning" },
    ]);
    expect(out.map((o) => o.text)).toEqual(["There is no OPD session then", "After the internship ends"]);
  });
});

describe("triggers (cron)", () => {
  it("the weekly run fires once per week at the set day and time", () => {
    // Sunday 20 Dec 2026, 6 pm is this week's run.
    const before = instant("2026-12-20", "17:50");
    const after = instant("2026-12-20", "18:10");
    expect(weeklyDue(before, 0, "18:00:00", "2026-12-13")).toBeNull();
    expect(weeklyDue(after, 0, "18:00:00", "2026-12-13")).toBe("2026-12-20");
    expect(weeklyDue(after, 0, "18:00:00", "2026-12-20")).toBeNull();
    // Missed by a day (the site was down): it still runs on Monday.
    expect(weeklyDue(instant("2026-12-21", "09:00"), 0, "18:00", "2026-12-13")).toBe("2026-12-20");
  });

  it("a cron tick runs the weekly plan once, then the daily top-up once, then waits for a mark", async () => {
    setup({ settings: { last_weekly_on: "2026-12-06" } }, instant("2026-12-14", "09:00"));
    const first = await runOpdCron(deps);
    expect(first.runs).toEqual([{ cohortId: COHORT, trigger: "weekly", status: "applied" }]);
    expect(T().clinic_opd_settings![0]!.last_weekly_on).toBe("2026-12-13");
    const second = await runOpdCron(deps);
    expect(second.runs).toEqual([{ cohortId: COHORT, trigger: "missed", status: "noop" }]);
    const third = await runOpdCron(deps);
    expect(third.runs).toEqual([]);
  });

  it("a marked cohort is planned only after a short wait (a burst of logs plans once)", async () => {
    setup({ settings: { last_weekly_on: "2026-12-13", dirty_at: new Date(instant("2026-12-14", "06:00") - 60_000).toISOString(), dirty_reasons: ["finish"] } }, instant("2026-12-14", "06:00"));
    expect((await runOpdCron(deps)).runs).toEqual([]);
    deps.now = instant("2026-12-14", "06:02");
    expect((await runOpdCron(deps)).runs).toEqual([{ cohortId: COHORT, trigger: "finish", status: "applied" }]);
    expect(T().clinic_opd_settings![0]!.dirty_at).toBeNull();
  });

  it("a visit marked Absent is replaced on the first tick after its session ends, not the next day; one nobody marked is not", async () => {
    setup({ students: 1, settings: { last_weekly_on: "2026-12-13" } }, instant("2026-12-14", "13:50"));
    T().clinic_opd_assignments!.push(
      { id: "today-1", cohort_id: COHORT, user_id: sid(0), date: TODAY, batch: "morning", state: "published", origin: "legacy", pinned: false },
      { id: "later-1", cohort_id: COHORT, user_id: sid(0), date: "2026-12-16", batch: "morning", state: "published", origin: "legacy", pinned: false },
    );
    T().clinic_sessions!.push({ id: "ses-t", cohort_ids: [COHORT], date: TODAY, start_time: "11:00:00", end_time: "14:00:00", kind: "opd_morning", title: "OPD", status: "scheduled" });
    // Before the morning session ends (2 pm): no missed-day plan.
    const early = await runOpdCron(deps);
    expect(early.runs.some((r) => r.trigger === "missed" && runs().some((x) => (x.reasons as string[])?.includes("missed:2026-12-14:morning")))).toBe(false);
    deps.now = instant("2026-12-14", "14:10");
    const had = days().length;
    const saved = structuredClone(T().clinic_opd_runs!);
    await runOpdCron(deps);
    expect(days()).toHaveLength(had); // not marked yet: they may have come
    T().clinic_opd_runs = saved;
    (T().clinic_attendance ??= []).push({ id: "abs", session_id: "ses-t", user_id: sid(0), in_at: null, out_at: null });
    const after = await runOpdCron(deps);
    expect(after.runs).toEqual([{ cohortId: COHORT, trigger: "missed", status: "applied" }]);
    const mine = days().filter((d) => d.user_id === sid(0));
    // The missed row stays; one more day replaces it, never on the same date.
    expect(mine.map((d) => d.id)).toEqual(expect.arrayContaining(["today-1", "later-1"]));
    expect(mine).toHaveLength(3);
    expect(mine.filter((d) => d.date === TODAY)).toHaveLength(1);
    // Once per session.
    expect((await runOpdCron(deps)).runs.some((r) => r.trigger === "missed" && r.status !== "noop" && r.status !== "skipped")).toBe(false);
  });

  it("a weekly run that finds another run working gives the week back and runs on the next tick", async () => {
    setup({ settings: { last_weekly_on: "2026-12-06" } }, instant("2026-12-14", "06:00"));
    T().clinic_opd_runs!.push({ id: "r-busy", cohort_id: COHORT, status: "running", running_key: COHORT, started_at: new Date(deps.now - 60_000).toISOString() });
    expect((await runOpdCron(deps)).runs).toEqual([{ cohortId: COHORT, trigger: "weekly", status: "busy" }]);
    expect(T().clinic_opd_settings![0]!.last_weekly_on).toBe("2026-12-06");
    Object.assign(runs().find((r) => r.id === "r-busy")!, { status: "applied", running_key: null });
    expect((await runOpdCron(deps)).runs).toEqual([{ cohortId: COHORT, trigger: "weekly", status: "applied" }]);
    expect(T().clinic_opd_settings![0]!.last_weekly_on).toBe("2026-12-13");
  });

  it("marks that keep coming every minute still plan within 10 minutes of the first", () => {
    const now = NOW;
    const iso = (ms: number) => new Date(ms).toISOString();
    expect(dirtyDue({ dirty_at: iso(now - 60_000), dirty_since: iso(now - 5 * 60_000) }, now)).toBe(false);
    expect(dirtyDue({ dirty_at: iso(now - 60_000), dirty_since: iso(now - 10 * 60_000) }, now)).toBe(true);
    expect(dirtyDue({ dirty_at: iso(now - 3 * 60_000) }, now)).toBe(true);
    // A first mark from before the last run does not count.
    expect(dirtyDue({ dirty_at: iso(now - 60_000), dirty_since: iso(now - 20 * 60_000), last_run_at: iso(now - 15 * 60_000) }, now)).toBe(false);
    expect(dirtyDue({ dirty_at: null }, now)).toBe(false);
  });

  it("two sweeps at the same moment never pass the 2-a-day limit", async () => {
    const at = new Date(NOW - 3_600_000).toISOString();
    T().clinic_opd_events!.push(
      { id: "s1", cohort_id: COHORT, user_id: sid(0), entity: "assignment", action: "added", to_date: "2026-12-21", to_batch: "morning", created_at: at, notified_at: at, notification_key: "k1" },
      { id: "u1", cohort_id: COHORT, user_id: sid(0), entity: "assignment", action: "added", to_date: "2026-12-22", to_batch: "morning", created_at: at, notified_at: null },
      { id: "u2", cohort_id: COHORT, user_id: sid(0), entity: "assignment", action: "added", to_date: "2026-12-23", to_batch: "morning", created_at: at, notified_at: null },
    );
    // Both sweeps read the waiting rows before either sends.
    const slowNotify = deps.notify;
    deps.notify = async (i) => (await new Promise((r) => setTimeout(r, 5)), slowNotify(i));
    await Promise.all([sendScheduleNotices(db, COHORT, NOW, deps.notify), sendScheduleNotices(db, COHORT, NOW, deps.notify)]);
    expect(sent).toHaveLength(1);
    expect(T().clinic_opd_events!.filter((e) => e.notified_at)).toHaveLength(3);
  });

  it("a failed send puts the rows back for the next sweep", async () => {
    T().clinic_opd_events!.push({ id: "u1", cohort_id: COHORT, user_id: sid(0), entity: "assignment", action: "added", to_date: "2026-12-22", to_batch: "morning", created_at: new Date(NOW).toISOString(), notified_at: null });
    const r = await sendScheduleNotices(db, COHORT, NOW, async () => ({ error: "provider down", created: 0, emailed: 0, emailFailed: 0, batchId: null }));
    expect(r.errors).toHaveLength(1);
    expect(T().clinic_opd_events![0]!.notified_at).toBeNull();
  });

  it("holds a student's third notice of the day and sends it the next day", async () => {
    const ev = (i: number, at: number) => ({ id: `e${i}`, cohort_id: COHORT, user_id: sid(0), entity: "assignment", action: "added", code: "added_need", from_date: null, from_batch: null, to_date: "2026-12-21", to_batch: "morning", created_at: new Date(at).toISOString(), notified_at: null });
    T().clinic_opd_events!.push(
      { ...ev(1, NOW - 3600_000), notified_at: new Date(NOW - 3000_000).toISOString(), notification_key: "k1" },
      { ...ev(2, NOW - 3600_000), notified_at: new Date(NOW - 2000_000).toISOString(), notification_key: "k2" },
      ev(3, NOW - 60_000),
    );
    T().clinic_opd_settings![0]!.last_weekly_on = "2026-12-13";
    deps.now = instant("2026-12-14", "06:00");
    await runOpdCron(deps);
    expect(sent).toHaveLength(0);
    deps.now = instant("2026-12-15", "06:00");
    await runOpdCron(deps);
    expect(sent).toHaveLength(1);
    expect(sent[0]!.title).toBe("New OPD day");
  });
});
