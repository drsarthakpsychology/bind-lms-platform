import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

/**
 * One walk through every list, count, search, picker, board and export: a
 * batch that has ended, and a student only in it, must be in none of them;
 * reopened, they are back. The same walk for one student who was ended while
 * their batch still runs. A new list belongs in WALK.
 */
const h = vi.hoisted(() => ({ db: null as unknown as TestDb }));

/** The shared test database; a call it does not know (or a database function) changes nothing. */
function open() {
  const wrap = (q: object): object =>
    new Proxy(q, {
      get(t, k) {
        if (k === "then") return (t as PromiseLike<unknown>).then.bind(t);
        const v = (t as Record<string | symbol, unknown>)[k];
        const self = () => wrap(t);
        return typeof v === "function" ? (...a: unknown[]) => { const r = (v as (...x: unknown[]) => unknown).apply(t, a); return r && typeof r === "object" ? wrap(r as object) : r; } : self;
      },
    });
  return { from: (t: string) => wrap(h.db.from(t) as object), rpc: () => wrap(h.db.from("no_rows") as object), auth: { getUser: async () => ({ data: { user: { id: "me" } } }) } };
}
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (f: unknown) => f }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined, getAll: () => [] }), headers: async () => new Headers() }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => open(), createClient: async () => open() }));
vi.mock("@/lib/auth/guards", async (orig) => {
  const me = { id: "me", email: "me@x.in", role: "admin", status: "active", scope: "full" };
  return { ...(await orig<object>()), requireAdmin: async () => me, requireSuperAdmin: async () => me, requireSession: async () => me, isSuperAdmin: () => true };
});
vi.mock("@/lib/clinic/db", () => ({ clinicDb: () => open() }));

import { listCertificateEligible } from "@/app/(dashboard)/admin/achievements/actions";
import { adminHome, realRoster } from "@/lib/app-api/admin";
import { loadActivity } from "@/lib/analytics/activity";
import { loadIssued } from "@/lib/certificates/issued-load";
import { loadStudioSetup } from "@/lib/certificates/studio-data";
import { rangeAttendanceCsv } from "@/lib/clinic/attendance-export";
import { adminCohort, cohortStudents, seenCohorts, type Db } from "@/lib/clinic/data";
import { loadCohortSummaries, loadCourseCohorts } from "@/lib/cohorts/admin-data";
import { loadPeople, loadPipeline } from "@/lib/crm/people";
import { loadDoubts } from "@/lib/doubts/data";
import { loadLearningInsights } from "@/lib/insights/load";
import { cohortPeers } from "@/lib/games/server";
import { loadTeacherData } from "@/lib/lab/teacher";
import { loadBoard, resetBoardCache } from "@/lib/learn/leaderboard";
import { loadStudents } from "@/lib/leagues/data";
import { loadAdminOverview } from "@/lib/admin/overview";
import { loadSignOffRequests } from "@/lib/admin/signoffs";
import { loadLoginRows } from "@/lib/people/logins-data";
import { loadRoster } from "@/lib/people/roster-data";
import { adminSight } from "@/lib/people/sight";
import { searchIndexEntries } from "@/lib/search/index-entries";
import { loadStandingFresh } from "@/lib/standing/board";

const admin = () => open() as never;
const db = () => open() as unknown as Db;
/** Every list and count. `quiet`: answers only totals or a file, so there is no name to look for after reopening. */
const WALK: { name: string; run: () => Promise<unknown>; quiet?: true }[] = [
  { name: "Students (roster)", run: async () => ({ ...(await loadRoster()), everyone: null }) },
  { name: "Students in the app", run: () => realRoster() },
  { name: "Home on the website", run: async () => { const o = await loadAdminOverview(); return { ...o, roster: { ...o.roster, everyone: null } }; } },
  { name: "Home in the app", run: () => adminHome(true), quiet: true },
  { name: "Batches", run: () => loadCohortSummaries() },
  { name: "A course's batches", run: () => loadCourseCohorts("course") },
  { name: "Clinic batch picker", run: () => seenCohorts(db(), null) },
  { name: "The batch the clinic opens on", run: () => adminCohort(db(), null) },
  { name: "Attendance export", run: () => rangeAttendanceCsv(db(), null, "2026-12-01", "2026-12-31", Date.parse("2026-12-23T06:00:00Z")).catch((e: Error) => e.message), quiet: true },
  { name: "Admissions", run: () => loadPipeline(admin()) },
  { name: "People", run: () => loadPeople(admin()) },
  { name: "Logins", run: () => loadLoginRows() },
  { name: "Search", run: () => searchIndexEntries({ role: "admin", scope: "full", blocked: [], flags: {} } as never), quiet: true },
  { name: "Certificates given", run: () => loadIssued(admin()) },
  { name: "Certificate studio", run: async () => (await loadStudioSetup(admin())).setup },
  { name: "Who does not have a certificate", run: () => listCertificateEligible("ach") },
  { name: "Doubts", run: () => loadDoubts({ userId: "me", isAdmin: true, cohortIds: [], cohortFilter: null }) },
  { name: "Activity", run: () => loadActivity().then((a) => ({ rows: a.rows })) },
  { name: "Insights", run: () => loadLearningInsights(), quiet: true },
  { name: "Lab", run: () => loadTeacherData() },
  { name: "Sign offs", run: () => loadSignOffRequests(admin()), quiet: true },
  { name: "Weekly board", run: () => loadBoard() },
  { name: "Standing board", run: () => loadStandingFresh() },
  { name: "Clinic lists of a running batch", run: () => cohortStudents(db(), "run"), quiet: true },
  { name: "Quiz best in the batch", run: () => cohortPeers("here"), quiet: true },
  { name: "Leagues", run: () => loadStudents(admin()) },
];

const COHORT = { id: "gone", name: "Zz Ended Batch", course_id: "course", created_at: "2026-10-01T00:00:00Z", starts_on: null, ends_on: null };
beforeEach(() => {
  resetBoardCache();
  const p = (id: string, name: string) => ({ id, name, email: `${id}@school.in`, role: "student", status: "active", scope: "full", is_test: false, created_at: "2026-10-01T00:00:00Z", active_session_token: "t", roll_number: null, mobile_number: null });
  h.db = makeTestDb({
    cohorts: [{ ...COHORT, status: "ended", completed_at: "2026-12-20T00:00:00Z", reopened_at: null }, { ...COHORT, id: "run", name: "Running Batch", status: "active", completed_at: null, reopened_at: null }],
    cohort_members: [{ cohort_id: "gone", user_id: "zzended", added_at: "2026-10-01T00:00:00Z" }, { cohort_id: "run", user_id: "here", added_at: "2026-10-01T00:00:00Z" }, { cohort_id: "run", user_id: "zzleft", added_at: "2026-10-01T00:00:00Z" }],
    // An old tick from "Batches I see": it does not bring an ended batch back.
    feature_flags: [{ key: "batch:gone", status: "unlocked" }, { key: "learn", status: "unlocked" }],
    profiles: [p("zzended", "Zzended Person"), { ...p("zzleft", "Zzleft Person"), status: "blocked", block_reason: "[removed] left the course" }, p("here", "Asha Rao"), { ...p("me", "Owner"), role: "admin" }],
    learn_progress: ["zzended", "zzleft", "here"].map((user_id) => ({ user_id, xp: 90, s_xp: 90, state_xp: 90, state: { xp: 90 } })),
    credentials: ["zzended", "zzleft", "here"].map((user_id) => ({ id: `cr-${user_id}`, credential_id: `V-${user_id}`, user_id, type: "certificate", status: "issued", student_name: user_id, created_at: "2026-12-01T00:00:00Z" })),
    credential_invites: ["zzended", "zzleft", "here"].map((u) => ({ id: u, email: `${u}@school.in`, name: u, status: "sent", created_at: "2026-10-01T00:00:00Z" })),
    doubts: ["zzended", "zzleft", "here"].map((user_id) => ({ id: `d-${user_id}`, user_id, title: `Doubt of ${user_id}`, body: "", kind: "doubt", status: "open", cohort_id: null, created_at: "2026-12-01T00:00:00Z" })),
    lab_runs: ["zzended", "zzleft", "here"].map((user_id) => ({ id: `l-${user_id}`, user_id, exp_id: "x", cohort_id: null, mode: "solo", variant: null, created_at: "2026-12-01T00:00:00Z", summary: {} })),
    achievements: [{ id: "ach", type: "certificate", requirements: {}, title: "Course certificate" }],
    lessons: [], courses: [{ id: "course", title: "Course", is_published: true }], lesson_cohorts: [],
  });
});

const text = (v: unknown) => JSON.stringify(v, (_k, x: unknown) => (x instanceof Map ? [...x] : x instanceof Set ? [...x] : x)) ?? "";
const shows = (t: string) => /zzended|Zz Ended Batch|"gone"/i.test(t);
const showsLeft = (t: string) => /zzleft/i.test(t);

describe("an ended batch", () => {
  it.each(WALK.map((w) => [w.name, w] as const))("is not in: %s", async (_n, w) => {
    const t = text(await w.run());
    expect(shows(t), t.slice(0, 600)).toBe(false);
  });

  it.each(WALK.filter((w) => !w.quiet).map((w) => [w.name, w] as const))("comes back when it is reopened: %s", async (_n, w) => {
    Object.assign(h.db.tables.cohorts![0]!, { status: "active", completed_at: null, reopened_at: "2026-12-23T00:00:00Z" });
    // The doors that open a certificate list leave out who already has one.
    if (w.name.startsWith("Who does not")) h.db.tables.credentials = [];
    expect(shows(text(await w.run()))).toBe(true);
  });

  it("is still named where it can be reopened, and only there", async () => {
    expect((await adminSight()).batches).toContainEqual({ id: "gone", name: "Zz Ended Batch", ended: true, seen: false });
  });
});

/** The lists that name batches, not people, or are asked about the other batch. */
const BATCHES_ONLY = new Set(["Batches", "A course's batches", "Clinic batch picker", "The batch the clinic opens on"]);

describe("a student ended while the batch still runs", () => {
  it.each(WALK.map((w) => [w.name, w] as const))("is not in: %s", async (_n, w) => {
    const t = text(await w.run());
    expect(showsLeft(t), t.slice(0, 600)).toBe(false);
  });

  it.each(WALK.filter((w) => !BATCHES_ONLY.has(w.name) && (!w.quiet || /running batch|Quiz best/.test(w.name))).map((w) => [w.name, w] as const))("comes back when they are reopened: %s", async (_n, w) => {
    Object.assign(h.db.tables.profiles!.find((x) => x.id === "zzleft")!, { status: "active", block_reason: null });
    if (w.name.startsWith("Who does not")) h.db.tables.credentials = [];
    expect(showsLeft(text(await w.run()))).toBe(true);
  });
});
