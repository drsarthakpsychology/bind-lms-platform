/**
 * Test-only: an in-memory cohort for the OPD server tests, and a stand-in for
 * the database function clinic_opd_apply that follows the SQL's rules
 * (version check, protected and logged rows, one day per student per date,
 * seats, history rows, version up by one, run marked applied).
 */
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";
import { weekday } from "../time";

type Row = Record<string, unknown>;

export const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
export const ADMIN = "aaaaaaaa-0000-4000-8000-000000000001";
export const sid = (i: number) => `5a5a5a5a-0000-4000-8000-${String(i).padStart(12, "0")}`;

/** Seats Monday to Saturday, both times of day. */
export const SEATS = Object.fromEntries([1, 2, 3, 4, 5, 6].map((d) => [String(d), { morning: 2, evening: 2 }]));

export function opdSettings(over: Row = {}): Row {
  return {
    cohort_id: COHORT,
    seats: SEATS,
    cases_per_visit: 2,
    start_date: "2026-12-01",
    end_date: "2027-02-27",
    late_minutes: 10,
    holidays: [],
    freeze_days: 7,
    engine_mode: "auto",
    hold_days: 2,
    notice_days: 2,
    change_budget: 2,
    min_gain_days: 2,
    max_per_week: 6,
    bump: "high_only",
    expected_cases_per_visit: 2,
    engine_seed: 7,
    plan_version: 0,
    weekly_run_day: 0,
    weekly_run_time: "18:00:00",
    last_weekly_on: null,
    auto_topups: true,
    dirty_at: null,
    dirty_reasons: [],
    last_run_at: null,
    last_applied_hash: null,
    ...over,
  };
}

export type SeedOpts = { students?: number; settings?: Row; missing?: string[]; extra?: Record<string, Row[]>; quota?: number | null };

export function seedOpd(o: SeedOpts = {}): TestDb {
  const n = o.students ?? 3;
  const ids = Array.from({ length: n }, (_, i) => sid(i));
  const db = makeTestDb(
    {
      profiles: [
        ...ids.map((id, i) => ({ id, name: `Student ${i}`, roll_number: `R${i}`, role: "student", email: `s${i}@example.com`, status: "active", is_test: false })),
        { id: ADMIN, name: "Owner", roll_number: null, role: "admin", email: "owner@example.com", status: "active", is_test: false },
      ],
      cohorts: [{ id: COHORT, name: "Cohort 2", status: "active", created_at: "2026-10-01T00:00:00Z", completed_at: null }],
      cohort_members: ids.map((u) => ({ cohort_id: COHORT, user_id: u, added_at: "2026-11-01T00:00:00Z" })),
      clinic_opd_settings: [opdSettings(o.settings)],
      clinic_opd_prefs: [],
      clinic_sessions: [],
      clinic_attendance: [],
      clinic_leave_requests: [],
      clinic_opd_assignments: [],
      clinic_case_logs: [],
      clinic_case_quotas: o.quota === null ? [] : ids.map((u) => ({ user_id: u, cohort_id: COHORT, base: o.quota ?? 4 })),
      clinic_case_extras: [],
      clinic_opd_start_rules: [],
      clinic_opd_students: ids.map((u) => ({ cohort_id: COHORT, user_id: u, status: "active", duration_key: "2m", duration_weeks: null, shift: "both", start_override: null, end_override: null })),
      clinic_opd_student_staff: [],
      clinic_opd_away: [],
      clinic_case_records: [],
      clinic_case_papers: [],
      clinic_opd_runs: [],
      clinic_opd_events: [],
      clinic_team_members: [],
      notifications: [],
      ...o.extra,
    },
    o.missing ?? [],
    { clinic_opd_runs: [["cohort_id", "running_key"]] },
  );
  return db;
}

/** The running-run unique index (cohort_id) where status = 'running', imitated with a key column. */
export function runningKeyHook(db: TestDb): void {
  const from = db.from.bind(db);
  db.from = (t: string) => {
    const q = from(t) as unknown as { insert: (p: Row | Row[]) => unknown; update: (p: Row) => unknown };
    if (t !== "clinic_opd_runs") return q as never;
    const ins = q.insert.bind(q);
    const upd = q.update.bind(q);
    q.insert = (p: Row | Row[]) => ins(Array.isArray(p) ? p.map((r) => ({ ...r, running_key: r.status === "running" ? r.cohort_id : null })) : { ...p, running_key: p.status === "running" ? p.cohort_id : null });
    q.update = (p: Row) => upd(p.status && p.status !== "running" ? { ...p, running_key: null } : p);
    return q as never;
  };
}

export type ApplyCall = Record<string, unknown>;

/** clinic_opd_apply in memory. `today` is the India date the function would see. */
export function withApply(db: TestDb, today: string, calls: ApplyCall[] = [], opts: { marks?: boolean; notices?: boolean } = {}): TestDb & { rpc: (fn: string, a?: Record<string, unknown>) => Promise<{ data: unknown; error: { code?: string; message?: string } | null }> } {
  const t = () => db.tables;
  const rpc = async (fn: string, a: Record<string, unknown> = {}) => {
    if (fn === "clinic_opd_mark_dirty" && opts.marks !== false) {
      const s = (t().clinic_opd_settings ?? []).find((r) => r.cohort_id === a.p_cohort);
      if (!s || s.engine_mode === "off" || s.engine_mode === undefined) return { data: false, error: null };
      const stamp = new Date().toISOString();
      const lastRun = s.last_run_at ? String(s.last_run_at) : "";
      s.dirty_since = !s.dirty_at ? stamp : !s.dirty_since || String(s.dirty_since) < lastRun ? s.dirty_at : s.dirty_since;
      s.dirty_at = stamp;
      s.dirty_reasons = [...new Set([...((s.dirty_reasons as string[]) ?? []), String(a.p_reason)])].sort().slice(0, 50);
      return { data: true, error: null };
    }
    if (fn === "clinic_opd_claim_notice" && opts.notices !== false) {
      const evs = t().clinic_opd_events ?? [];
      const sent = new Set(evs.filter((e) => e.cohort_id === a.p_cohort && e.user_id === a.p_user && e.notification_key && String(e.notified_at ?? "") >= String(a.p_day_start)).map((e) => e.notification_key));
      if (sent.size >= Number(a.p_max)) return { data: [], error: null };
      const ids: string[] = [];
      for (const e of evs) {
        if ((a.p_ids as string[]).includes(String(e.id)) && e.cohort_id === a.p_cohort && e.user_id === a.p_user && !e.notified_at) {
          Object.assign(e, { notified_at: new Date().toISOString(), notification_key: a.p_key, channels: ["in_app", "push"] });
          ids.push(String(e.id));
        }
      }
      return { data: ids, error: null };
    }
    if (fn !== "clinic_opd_apply") return { data: null, error: { code: "PGRST202", message: `Could not find the function public.${fn}` } };
    calls.push(a);
    const s = (t().clinic_opd_settings ?? []).find((r) => r.cohort_id === a.p_cohort);
    if (!s) return { data: { ok: false, status: "no_settings" }, error: null };
    const c = (t().cohorts ?? []).find((r) => r.id === a.p_cohort);
    if (c?.completed_at) return { data: { ok: false, status: "completed" }, error: null };
    if (a.p_origin === "engine" && s.engine_mode === "off") return { data: { ok: false, status: "engine_off" }, error: null };
    if (s.plan_version !== a.p_version) return { data: { ok: false, status: "stale", version: s.plan_version }, error: null };
    const rows = (t().clinic_opd_assignments ??= []);
    const del = (a.p_delete as string[]) ?? [];
    const bad: Row[] = [];
    for (const id of del) {
      const r = rows.find((x) => x.id === id && x.cohort_id === a.p_cohort);
      const why = !r ? "not_found" : String(r.date) < today ? "past" : (t().clinic_case_logs ?? []).some((l) => l.assignment_id === id) ? "logged" : a.p_origin === "engine" && (r.pinned || r.origin === "admin") ? "protected" : null;
      if (why) bad.push({ id, why });
    }
    if (bad.length) return { data: { ok: false, status: "refused", rows: bad }, error: null };
    const ins = (a.p_insert as Row[]) ?? [];
    for (const i of ins) {
      const member = (t().cohort_members ?? []).some((m) => m.cohort_id === a.p_cohort && m.user_id === i.user_id);
      const why = !member ? "not_member" : weekday(String(i.date)) === 0 ? "sunday" : a.p_origin === "engine" && String(i.date) < today ? "past" : null;
      if (why) bad.push({ user_id: i.user_id, date: i.date, batch: i.batch, why });
    }
    if (bad.length) return { data: { ok: false, status: "refused", rows: bad }, error: null };
    const after = rows.filter((r) => !del.includes(String(r.id)));
    for (const i of ins) if (after.some((r) => r.state === "published" && r.user_id === i.user_id && r.date === i.date)) return { data: { ok: false, status: "conflict" }, error: null };
    const added = ins.map((i, k) => ({ id: `new-${rows.length}-${k}-${Math.random().toString(16).slice(2, 8)}`, cohort_id: a.p_cohort, user_id: i.user_id, date: i.date, batch: i.batch, state: "published", source: "new", origin: a.p_origin, pinned: Boolean(i.pinned) && a.p_origin === "admin", run_id: a.p_run ?? null }));
    const next = [...after, ...added];
    const seats = s.seats as Record<string, { morning?: number; evening?: number }>;
    const over: Row[] = [];
    for (const key of new Set(added.map((r) => `${r.date}|${r.batch}`))) {
      const [date, batch] = key.split("|") as [string, "morning" | "evening"];
      const used = next.filter((r) => r.cohort_id === a.p_cohort && r.state === "published" && r.date === date && r.batch === batch).length;
      const cap = seats[String(weekday(date))]?.[batch] ?? 0;
      if (used > cap) over.push({ date, batch, used, seats: cap });
    }
    if (over.length && !a.p_allow_over) return { data: { ok: false, status: "over_seats", sessions: over }, error: null };
    t().clinic_opd_assignments = next;
    for (const p of (a.p_pin as Row[]) ?? []) {
      const r = next.find((x) => x.id === p.id);
      if (r) r.pinned = p.pinned;
    }
    const evs = (t().clinic_opd_events ??= []);
    for (const e of (a.p_events as Row[]) ?? []) {
      const made = added.find((r) => r.user_id === e.user_id && r.date === e.to_date && r.batch === e.to_batch);
      evs.push({ id: `ev-${evs.length + 1}`, cohort_id: a.p_cohort, entity: "assignment", notified_at: null, created_at: new Date().toISOString(), run_id: a.p_run ?? null, actor: a.p_actor ?? null, ...e, assignment_id: e.assignment_id ?? made?.id ?? null, auto: e.auto ?? a.p_origin === "engine" });
    }
    s.plan_version = Number(s.plan_version) + 1;
    if (a.p_origin === "engine") {
      s.last_applied_hash = a.p_input_hash ?? s.last_applied_hash;
      if (s.dirty_at === a.p_dirty_seen) {
        s.dirty_at = null;
        s.dirty_reasons = [];
      }
    }
    if (a.p_mark_dirty) {
      s.dirty_at = new Date().toISOString();
      s.dirty_reasons = [...new Set([...((s.dirty_reasons as string[]) ?? []), String(a.p_mark_dirty)])];
    }
    if (a.p_run) {
      const run = (t().clinic_opd_runs ?? []).find((r) => r.id === a.p_run);
      if (run) Object.assign(run, { status: "applied", running_key: null, plan_version_after: s.plan_version });
    }
    return { data: { ok: true, status: "applied", version: s.plan_version, inserted: added.length, deleted: del.length, rows: added }, error: null };
  };
  return Object.assign(db, { rpc });
}
