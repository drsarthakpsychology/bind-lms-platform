import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

/**
 * Every door to a lecture, with the real rules behind it, over every kind of
 * person and lecture: the website's play permission (canAccessLesson), the
 * video stream for website and app (authorizeAndResolveLesson) and the
 * handouts (mayOpenCourseContent). Compared with the rule as it was before
 * the lecture's own status counted everywhere.
 */
vi.mock("server-only", () => ({}));
const h = vi.hoisted(() => ({ db: null as unknown as TestDb, profile: null as unknown }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ from: (t: string) => h.db.from(t) }),
  createAdminClient: () => ({ from: (t: string) => h.db.from(t) }),
}));
vi.mock("@/lib/auth/guards", () => ({ requireSession: async () => h.profile }));

import { canAccessLesson, canSaveLessonProgress } from "@/lib/enrollment";
import { authorizeAndResolveLesson } from "@/lib/media/proxy-client";
import { mayOpenCourseContent } from "./content-access";
import { handoutOpen, lecturePageView } from "./lecture-access";
import { NO_ACCESS_DATA } from "@/lib/cohorts/rules";

const DAY = 86_400_000;
const at = (days: number) => new Date(Date.now() + days * DAY).toISOString();

const ROLES = ["student", "alumni", "admin", "view_admin"] as const;
const SCOPES = ["full", "lectures_only"] as const;
/** `null`: a row older than the column. A scheduled lecture is `hidden` until its time. */
const STATUSES = ["hidden", "live", "unlocked", null] as const;
const PLACES = {
  "no batch": {},
  "batch with it": { member: at(-10), shared: true },
  "ended batch with it": { member: at(-90), shared: true, ended: true },
  "batch without it": { member: at(-10) },
  "batch that starts later": { member: at(5), shared: true },
  "single lecture": { grant: true },
  "single lecture, other batch": { grant: true, member: at(-10) },
  "single lecture, batch starts later": { grant: true, member: at(5), shared: true },
} as Record<string, { member?: string; shared?: boolean; ended?: boolean; grant?: boolean }>;

type Case = { role: (typeof ROLES)[number]; scope: (typeof SCOPES)[number]; status: (typeof STATUSES)[number]; place: string; published: boolean; enrolled: boolean };
const cases: Case[] = [];
for (const role of ROLES) for (const scope of SCOPES) for (const status of STATUSES) for (const place of Object.keys(PLACES)) for (const published of [true, false]) for (const enrolled of [true, false]) cases.push({ role, scope, status, place, published, enrolled });

/** The rule before: whose lecture it is, never whether it is open. */
function before(c: Case): boolean {
  if (c.role === "admin") return true;
  if (!c.published) return false;
  const p = PLACES[c.place];
  if (p.grant) return true;
  if (p.member) return Boolean(p.shared) && Date.parse(p.member) <= Date.now();
  return c.scope === "lectures_only" || c.enrolled;
}
const isOpen = (c: Case) => c.status === "unlocked" || c.status === null;

function setUp(c: Case) {
  const p = PLACES[c.place];
  h.profile = { id: "u", role: c.role, scope: c.scope };
  h.db = makeTestDb({
    lessons: [{ id: "L", course_id: "C", status: c.status, video_storage_path: "v.mp4", video_provider: "r2", video_bucket: "b", media_assets: [], courses: { is_published: c.published } }],
    course_enrollments: c.enrolled ? [{ user_id: "u", course_id: "C" }] : [],
    cohort_members: p.member ? [{ user_id: "u", cohort_id: "B", added_at: p.member }] : [],
    cohorts: [{ id: "B", status: p.ended ? "ended" : "active" }],
    lesson_cohorts: p.shared ? [{ lesson_id: "L", cohort_id: "B" }] : [],
    lesson_grants: p.grant ? [{ user_id: "u", lesson_id: "L" }] : [],
  });
}
const name = (c: Case) => `${c.role}, ${c.scope}, ${c.status}, ${c.place}, ${c.published ? "published" : "draft"}, ${c.enrolled ? "enrolled" : "not enrolled"}`;
const stream = async (c: Case, serviceRole: boolean) => (await authorizeAndResolveLesson({ userId: "u", role: c.role, scope: c.scope, lessonId: "L", serviceRole })).authorized;

/** All combinations at once; the names of those that differ. */
async function differing(cs: Case[], got: (c: Case) => Promise<boolean>, want: (c: Case) => boolean): Promise<string[]> {
  const out: string[] = [];
  for (const c of cs) {
    setUp(c);
    if ((await got(c)) !== want(c)) out.push(name(c));
  }
  return out;
}

beforeEach(() => vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test"));

const staff = (c: Case) => c.role === "admin" || c.role === "view_admin";
const doors: [string, (c: Case) => Promise<boolean>, (c: Case) => boolean][] = [
  ["play permission", async () => (await canAccessLesson("L")).ok, before],
  // The stream has always let both kinds of admin in.
  ["video stream, website", (c) => stream(c, false), (c) => staff(c) || before(c)],
  ["video stream, app", (c) => stream(c, true), (c) => staff(c) || before(c)],
  ["handouts", async () => (await mayOpenCourseContent(h.profile as never, { courseId: "C", coursePublished: (h.db.tables.lessons[0] as { courses: { is_published: boolean } }).courses.is_published, lessonId: "L" })) === true, before],
];

describe.each(doors)("%s", (_door, got, old) => {
  it("a lecture that is open answers everybody exactly as before", async () => {
    const open = cases.filter(isOpen);
    expect(open.length).toBe(512);
    expect(await differing(open, got, old)).toEqual([]);
  });
  it("hidden, scheduled and coming soon: no student or alumni, whatever their batch, grant or enrolment", async () => {
    expect(await differing(cases.filter((c) => !isOpen(c) && !staff(c)), got, () => false)).toEqual([]);
  });
  it("an admin as before, open or not", async () => {
    expect(await differing(cases.filter((c) => c.role === "admin"), got, old)).toEqual([]);
  });
});

describe("why it is closed, and what is still saved", () => {
  const c: Case = { role: "student", scope: "full", status: "live", place: "batch with it", published: true, enrolled: false };
  it("says closed only for a lecture that is theirs", async () => {
    setUp(c);
    expect(await canAccessLesson("L")).toMatchObject({ ok: false, closed: "live", courseId: "C" });
    setUp({ ...c, status: "hidden" });
    expect(await canAccessLesson("L")).toMatchObject({ ok: false, closed: "hidden" });
    setUp({ ...c, place: "batch without it" });
    expect(await canAccessLesson("L")).not.toHaveProperty("closed");
  });
  it("progress of a lecture closed again is still saved, as before", async () => {
    expect(await differing(cases, async () => (await canSaveLessonProgress("L")).ok, before)).toEqual([]);
  });
  it("a status that could not be read is not a yes", async () => {
    setUp({ ...c, status: "unlocked" });
    h.db.tables.lessons = [];
    expect(await mayOpenCourseContent(h.profile as never, { courseId: "C", coursePublished: true, lessonId: "L" })).toBe(false);
    h.db.missing.add("lessons");
    expect(await mayOpenCourseContent(h.profile as never, { courseId: "C", coursePublished: true, lessonId: "L" })).toBe("retry");
  });
});

describe("the lists of handouts", () => {
  const lessons = [{ id: "L1", status: "unlocked" }, { id: "L2", status: "hidden" }, { id: "L3", status: "live" }];
  const handouts = [{ lesson_id: null, course_id: "C" }, ...lessons.map((l) => ({ lesson_id: l.id, course_id: "C" }))];
  const list = (isAdmin: boolean) => lecturePageView({ access: NO_ACCESS_DATA, oldRule: true, isAdmin, courseId: "C", lessonId: "L1", lessons, handouts }).handouts.map((m) => m.lesson_id);
  it("name no handout of a closed lecture to a student, all to an admin", () => {
    expect(list(false)).toEqual([null, "L1"]);
    expect(list(true)).toEqual([null, "L1", "L2", "L3"]);
    expect(handoutOpen(NO_ACCESS_DATA, true, false, "L2", "hidden")).toBe(false);
    expect(handoutOpen(NO_ACCESS_DATA, true, false, "L1", "unlocked")).toBe(true);
    expect(handoutOpen(NO_ACCESS_DATA, false, true, "L2", "hidden")).toBe(true);
  });
});
