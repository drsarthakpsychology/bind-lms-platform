/**
 * How many questions one page asks the database. The pages are drawn on the
 * server against a fake client that counts, for one student with a course, a
 * task that is due, OPD days, a class and a published OPD round.
 *
 * React's cache() works only while the server draws a page, so it is stood in
 * for here by one with the same rule: one answer for the same arguments, for
 * one page. Reading a number: run with SHOW_READS=1 for the list per table.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  db: null as unknown,
  reads: {} as Record<string, number>,
  /** Each question takes this long (ms). */
  slow: 0,
  /** Today without its Assignments, to compare. */
  noAssignments: false,
  /** Off: as outside a page, where nothing is kept. */
  keep: true,
  page: new Map<unknown, { args: unknown[]; value: unknown }[]>(),
  profile: {} as Record<string, unknown>,
}));

vi.mock("server-only", () => ({}));
vi.mock("react", async (orig) => ({
  ...(await orig<typeof import("react")>()),
  ViewTransition: undefined,
  addTransitionType: undefined,
  cache: (fn: (...a: unknown[]) => unknown) => (...args: unknown[]) => {
    if (!h.keep) return fn(...args);
    const kept = h.page.get(fn) ?? [];
    h.page.set(fn, kept);
    const hit = kept.find((k) => k.args.length === args.length && k.args.every((a, i) => Object.is(a, args[i])));
    if (hit) return hit.value;
    const value = fn(...args);
    kept.push({ args, value });
    return value;
  },
}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined, getAll: () => [] }), headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect ${to}`);
  },
  notFound: () => {
    throw new Error("not found");
  },
  useRouter: () => ({ refresh() {} }),
  usePathname: () => "/dashboard",
}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (f: unknown) => f }));
vi.mock("@/lib/auth/session", async (orig) => ({ ...(await orig<typeof import("@/lib/auth/session")>()), getSession: async () => ({ status: "ok", profile: h.profile }) }));
vi.mock("@/lib/supabase/server", () => {
  const counting = () => ({
    auth: { getUser: async () => ({ data: { user: { id: h.profile.id } }, error: null }) },
    from: (t: string) => {
      const q = (h.db as { from: (t: string) => { then: (...a: unknown[]) => unknown } }).from(t);
      const then = q.then.bind(q);
      q.then = (...a: unknown[]) => {
        h.reads[t] = (h.reads[t] ?? 0) + 1;
        return h.slow ? new Promise((r) => setTimeout(r, h.slow)).then(() => then(...a)) : then(...a);
      };
      return q;
    },
    rpc: async (fn: string) => {
      h.reads[`rpc ${fn}`] = (h.reads[`rpc ${fn}`] ?? 0) + 1;
      return { data: null, error: { code: "PGRST202", message: `Could not find the function public.${fn}` } };
    },
  });
  return { createAdminClient: counting, createClient: async () => counting() };
});

vi.mock("@/components/assignments/assignments-block", async (orig) => {
  const real = await orig<typeof import("@/components/assignments/assignments-block")>();
  return { AssignmentsBlock: async (p: Parameters<typeof real.AssignmentsBlock>[0]) => (h.noAssignments ? null : real.AssignmentsBlock(p)) };
});

import { loadCourseOverview } from "@/components/course/course-overview";
import { runInAppContext, type AppRequestContext } from "@/lib/app-api/context";
import type { Profile } from "@/lib/auth/session";
import { loadBundle } from "@/lib/clinic/data";
import { certStandings } from "@/lib/clinic/certificate-attendance";
import { clinicDb } from "@/lib/clinic/db";
import { COHORT, seedOpd, sid } from "@/lib/clinic/engine/server-testkit";
import { myOpdPlan } from "@/lib/clinic/engine/students";
import { getMyOnline } from "@/lib/clinic/online-store";
import { myRound } from "@/lib/clinic/rounds";
import { getMyAttendance, getMyLeave, getMyOpd, getToday, getWeek } from "@/lib/clinic/student";
import { myVisitCases } from "@/lib/clinic/visit-cases";
import { loadCourseRecord } from "@/lib/course-end/record";
import { keepForPage } from "@/lib/db/keep-for-page";
import ClinicPage from "./clinic/page";
import DashboardPage from "./dashboard/page";
import LearnPage from "./learn/page";

const ME = sid(0);
const NOW = Date.parse("2026-12-21T05:00:00Z");
const LESSON = "1e550000-0000-4000-8000-000000000001";
const COURSE = "c0550000-0000-4000-8000-000000000001";
const ROUND = "20d00000-0000-4000-8000-000000000001";
const TEAM = "7ea00000-0000-4000-8000-000000000001";

const day = (id: string, date: string) => ({ id, cohort_id: COHORT, user_id: ME, date, batch: "morning", state: "published", kind: "regular", pinned: false, origin: "admin", team_id: TEAM, created_at: "2026-12-01T00:00:00Z" });
const session = (id: string, date: string, kind: string, over: object = {}) => ({ id, title: kind, kind, date, start_time: "09:00:00", end_time: "12:00:00", cohort_ids: [COHORT], status: "scheduled", compulsory: true, ...over });

function world() {
  return seedOpd({
    students: 3,
    extra: {
      feature_flags: [{ key: "learn", status: "unlocked" }, { key: "ui_v2", status: "unlocked" }, { key: "look_blocks", status: "unlocked" }],
      clinic_sessions: [session("s1", "2026-12-14", "opd_morning"), session("s2", "2026-12-23", "opd_morning"), session("s3", "2026-12-22", "discussion")],
      clinic_attendance: [{ id: "t1", session_id: "s1", user_id: ME, in_at: "2026-12-14T04:00:00Z", out_at: null }],
      clinic_opd_assignments: [day("a1", "2026-12-14"), day("a2", "2026-12-23")],
      clinic_teams: [{ id: TEAM, cohort_id: COHORT, name: "Team 1", batch: "morning", lead_id: ME, chat_link: null, archived_at: null, created_at: "2026-12-01T00:00:00Z" }],
      clinic_team_members: [0, 1].map((i) => ({ team_id: TEAM, cohort_id: COHORT, user_id: sid(i), added_at: "2026-12-01T00:00:00Z" })),
      clinic_opd_rounds: [{ id: ROUND, cohort_id: COHORT, status: "published", prefs_open_at: "2026-12-01T00:00:00Z", prefs_close_at: "2026-12-05T00:00:00Z", published_at: "2026-12-06T00:00:00Z", start_date: "2026-12-08", end_date: "2027-01-30", created_at: "2026-12-01T00:00:00Z", plan: null, invited: null }],
      courses: [{ id: COURSE, title: "Clinical psychology", is_published: true, weeks: 1 }],
      course_enrollments: [{ user_id: ME, course_id: COURSE }],
      lessons: [{ id: LESSON, course_id: COURSE, title: "Interviewing", order_index: 1, video_storage_path: "v", description: "d", week: 1, status: "unlocked" }],
      lesson_cohorts: [{ lesson_id: LESSON, cohort_id: COHORT }],
      assignments: [{ id: "a5510000-0000-4000-8000-000000000001", lesson_id: LESSON, title: "Your task", is_published: true, due_at: "2026-12-24T12:00:00Z", kind: "text", created_at: "2026-12-01T00:00:00Z" }],
    },
  });
}

type El = { type?: unknown; props?: Record<string, unknown> };
const isServer = (t: unknown): t is (p: unknown) => Promise<unknown> => typeof t === "function" && t.constructor.name === "AsyncFunction";
/** Runs every async component of a page, as the server does. The others ask nothing. */
async function draw(node: unknown): Promise<void> {
  const it_ = await node;
  if (Array.isArray(it_)) return void (await Promise.all(it_.map(draw)));
  if (!it_ || typeof it_ !== "object" || !("props" in it_)) return;
  const { type, props } = it_ as El;
  if (isServer(type)) return draw(type(props));
  await Promise.all(Object.values(props ?? {}).filter((v) => v && typeof v === "object").map(draw));
}

async function reads(page: () => unknown): Promise<{ all: number; by: Record<string, number> }> {
  h.page.clear();
  h.reads = {};
  await draw(page());
  const all = Object.values(h.reads).reduce((n, x) => n + x, 0);
  return { all, by: { ...h.reads } };
}

const today = () => DashboardPage({ searchParams: Promise.resolve({}) });
const learn = () => LearnPage();
const clinic = () => ClinicPage({ searchParams: Promise.resolve({}) });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test";
  h.db = world();
  Object.assign(h, { keep: true, slow: 0, noAssignments: false, reads: {} });
  h.page.clear();
  h.profile = { id: ME, name: "Student 0", email: "s0@example.com", role: "student", scope: "full", status: "active", expires_at: null };
});

/** Only the student's bundle asks this table: its number is the number of bundles read. */
const BUNDLE = "clinic_case_quotas";

describe("questions to the database for one page", () => {
  it("Today, Learn and Clinic stay under their number", async () => {
    // The switches are kept for half a minute by the server itself: read them before counting.
    await reads(today);
    const out = { today: await reads(today), learn: await reads(learn), clinic: await reads(clinic) };
    if (process.env.SHOW_READS) process.stdout.write(`${JSON.stringify(out, null, 1)}\n`);
    // 28 Dec 2026, before: 223, 42 and 171, with 5 bundles on Today and 6 on Clinic.
    // 135 since the OPD team sees the mobile numbers (two reads more).
    // 136 since "I didn't get a case": one read more here and on Clinic, only when an OPD day has come and is not counted yet.
    expect(out.today.all).toBeLessThanOrEqual(136);
    expect(out.learn.all).toBeLessThanOrEqual(39);
    expect(out.clinic.all).toBeLessThanOrEqual(78);
    expect([out.today.by[BUNDLE], out.clinic.by[BUNDLE]]).toEqual([1, 1]);
  });
});

/**
 * Nothing inside can be changed any more: every row and list is frozen, so a change
 * throws, and a Map or Set writes down who tried (some readers catch errors).
 */
function freeze(v: unknown, tries: string[] = [], seen = new Set<unknown>()): string[] {
  if (!v || typeof v !== "object" || seen.has(v)) return tries;
  seen.add(v);
  if (v instanceof Map || v instanceof Set) {
    for (const m of ["set", "add", "delete", "clear"]) {
      if (m in v) Object.defineProperty(v, m, { value: () => { tries.push(m); throw new Error(`the shared bundle was changed: ${m}`); } });
    }
    for (const x of v.values()) freeze(x, tries, seen);
  } else for (const x of Object.values(v)) freeze(x, tries, seen);
  Object.freeze(v);
  return tries;
}

describe("one clinic bundle for everybody on the page", () => {
  const db = () => clinicDb();
  /** Something in every list of the bundle, not in order, so that a sort or a push would show. */
  const fill = () => {
    const t = (h.db as ReturnType<typeof world>).tables;
    const mine = { user_id: ME, cohort_id: COHORT };
    t.clinic_leave_requests = [
      { ...mine, id: "l1", kind: "leave", session_ids: ["s3"], reason: "x", status: "approved", leave_at: null, created_at: "2026-12-10T00:00:00Z" },
      { ...mine, id: "l2", kind: "early", session_ids: ["s3"], reason: "y", status: "pending", leave_at: "11:00", created_at: "2026-12-18T00:00:00Z" },
    ];
    t.clinic_leave_allowances = [{ ...mine, allowance: 3 }];
    t.clinic_case_logs = [{ ...mine, id: "c1", assignment_id: "a1", date: "2026-12-14", cases: 2, absent: false }];
    t.clinic_case_extras = [{ ...mine, id: "e2", count: 2, created_at: "2026-12-12T00:00:00Z" }, { ...mine, id: "e1", count: 1, created_at: "2026-12-11T00:00:00Z" }];
    t.clinic_opd_prefs = [{ ...mine, batch: "morning" }];
    t.clinic_case_records = [{ ...mine, id: "r1", source: "offline", completion: "completed", assignment_id: null, slot: null, paper_due_on: null }];
    t.clinic_online_marks = [{ ...mine, id: "m1", session_id: "s3", source: "admin", applied_at: null, outcome: null, created_at: "2026-12-20T00:00:00Z" }];
    t.clinic_opd_away_ranges = [{ ...mine, id: "w1", from_date: "2026-12-28", to_date: "2026-12-30", status: "approved" }];
  };
  const everyReader = () =>
    Promise.all([
      getToday(db(), ME, null, NOW),
      getWeek(db(), ME, null, null, NOW),
      getWeek(db(), ME, null, "2026-12-28", NOW),
      getMyAttendance(db(), ME, null, NOW),
      getMyLeave(db(), ME, null, NOW),
      getMyOpd(db(), ME, null, NOW),
      myOpdPlan(db(), ME, null, NOW),
      myRound(db(), ME, null, NOW),
      myVisitCases(db(), ME, null, NOW),
      getMyOnline(db(), ME, null, NOW),
      loadCourseRecord(db(), ME, NOW),
      certStandings(db(), [ME], NOW),
    ]);

  it("no reader changes it, and each says what it says with a bundle of its own", async () => {
    fill();
    h.keep = false;
    const alone = await everyReader();
    expect(h.reads[BUNDLE]).toBe(12);
    h.keep = true;
    const shared = await loadBundle(db(), COHORT, ME, { now: NOW });
    for (const [name, v] of Object.entries(shared)) if (Array.isArray(v)) expect(v.length, name).toBeGreaterThan(0);
    const before = structuredClone(shared);
    const tries = freeze(shared);
    h.reads = {};
    expect(await everyReader()).toEqual(alone);
    await draw(clinic());
    expect(await loadBundle(db(), COHORT, ME)).toBe(shared);
    expect(shared).toEqual(before);
    expect(tries).toEqual([]);
    expect(h.reads[BUNDLE]).toBeUndefined();
  });

  it("the app: once for a GET, and afresh after a save", async () => {
    const ctx = (reading: boolean) => ({ reading, profile: h.profile, user: { id: ME }, session: { status: "ok", profile: h.profile } }) as unknown as AppRequestContext;
    const both = () => Promise.all([getToday(db(), ME, null, NOW), myOpdPlan(db(), ME, null, NOW)]);
    await runInAppContext(ctx(true), both);
    expect(h.reads[BUNDLE]).toBe(1);
    await runInAppContext(ctx(false), async () => {
      const left = async () => (await getMyOpd(db(), ME, null, NOW)).quota.total;
      const was = await left();
      (h.db as ReturnType<typeof world>).tables.clinic_case_quotas!.find((q) => q.user_id === ME)!.base = 9;
      expect([was, await left()]).toEqual([4, 9]);
    });
  });

  it("the course is worked out once on Today, and nobody changes it", async () => {
    const profile = h.profile as unknown as Profile;
    const shared = await loadCourseOverview(COURSE, profile);
    expect(shared?.weeks[0]?.assignments).toHaveLength(1);
    const before = structuredClone(shared);
    h.reads = {};
    await draw(today());
    expect(h.reads.materials).toBeUndefined();
    expect(await loadCourseOverview(COURSE, profile)).toBe(shared);
    expect(shared).toEqual(before);
  });

  it("a read that failed is asked again", async () => {
    let n = 0;
    const load = async () => {
      if (!n++) throw new Error("no answer");
      return n;
    };
    await expect(keepForPage("k", load)).rejects.toThrow("no answer");
    expect([await keepForPage("k", load), await keepForPage("k", load)]).toEqual([2, 2]);
  });
});

it.each(["full", "lectures_only"])("Today does not wait for Assignments, and keeps its place free (%s)", async (scope) => {
  h.profile = { ...h.profile, scope };
  await reads(today); // the switches, kept by the server
  const inner = ((await today()) as El).props!.children as El;
  /** Until the tiles are there, in questions asked one after another; then the block's slot, and how much later it comes. */
  const time = async (noAssignments: boolean) => {
    h.page.clear();
    Object.assign(h, { noAssignments, slow: 40 });
    const from = performance.now();
    const rounds = () => Math.round((performance.now() - from) / 40);
    const page = (await (inner.type as (p: unknown) => Promise<unknown>)(inner.props)) as El;
    const tiles = rounds();
    const slot = (page.props!.children as El[]).find((x) => x?.props && "assignments" in x.props)!.props!.assignments as El;
    await draw(slot.props!.children);
    return { tiles, block: rounds(), kept: (slot.props!.fallback as El).props };
  };
  const without = await time(true);
  const now = await time(false);
  if (process.env.SHOW_READS) process.stdout.write(`${JSON.stringify({ scope, without, now })}\n`);
  expect(now.tiles).toBeLessThanOrEqual(without.tiles + 1);
  expect(now.kept).toEqual({ open: 1 });
});
