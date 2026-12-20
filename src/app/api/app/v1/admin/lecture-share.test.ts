import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_TOKEN, STUDENT_ID, appReq, params, read } from "@/lib/app-api/test-kit";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/lib/test-mode/server", async (orig) => ({ ...(await orig<typeof import("@/lib/test-mode/server")>()), adminInTestMode: async () => false }));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { loadStudentAccess } from "@/lib/cohorts/access";
import { canWatch } from "@/lib/cohorts/rules";
import { getStreamVerdict, setStreamVerdict } from "@/lib/media/stream-cache";
import { GET as personGet, POST as personPost } from "./students/[id]/lectures/route";
import { GET as cohortGet, POST as cohortPost } from "./cohorts/[id]/lectures/route";

const C1 = "c1111111-1111-4111-8111-111111111111";
const C2 = "c2222222-2222-4222-8222-222222222222";
const L = (n: number) => `a${n}000000-0000-4000-8000-000000000000`;
const OWN = L(0);
const FROM_C1 = [L(1), L(2), L(3), L(4)];
const asAdmin = { token: ADMIN_TOKEN };
const sid = params({ id: STUDENT_ID });

beforeEach(() => {
  resetGuard({
    cohorts: [
      { id: C1, name: "Cohort 1" },
      { id: C2, name: "Cohort 2" },
    ],
    cohort_members: [{ cohort_id: C2, user_id: STUDENT_ID }],
    lessons: [OWN, ...FROM_C1].map((id, i) => ({ id, title: `Lecture ${i}`, week: 1, order_index: i, status: "unlocked", course_id: "k", video_storage_path: `v/${i}`, description: null })),
    lesson_cohorts: [{ cohort_id: C2, lesson_id: OWN }, ...FROM_C1.map((lesson_id) => ({ cohort_id: C1, lesson_id }))],
    lesson_grants: [],
  });
  clearDeviceCache();
});

/** What the student's lecture pages, app lists and video signing all read. */
const studentCanWatch = async (id: string) => canWatch(await loadStudentAccess(STUDENT_ID), id, false);

describe("app: one person's lectures", () => {
  it("students cannot read or change it", async () => {
    expect((await read(await personGet(appReq(`/admin/students/${STUDENT_ID}/lectures`), sid))).error?.code).toBe("forbidden");
    expect((await read(await personPost(appReq(`/admin/students/${STUDENT_ID}/lectures`, { body: { lessonIds: [L(1)], give: true } }), sid))).error?.code).toBe("forbidden");
  });

  it("shows exactly their one lecture, from their cohort", async () => {
    const r = await read(await personGet(appReq(`/admin/students/${STUDENT_ID}/lectures`, asAdmin), sid));
    expect(r.data).toMatchObject({ openCount: 1, canWrite: true, cohorts: [{ id: C2, name: "Cohort 2" }] });
    expect(r.data.held.map((h: { id: string; given: boolean; fromCohorts: { name: string }[] }) => [h.id, h.given, h.fromCohorts.map((c) => c.name)])).toEqual([[OWN, false, ["Cohort 2"]]]);
    expect(r.data.others).toHaveLength(4);
  });

  it("give four, then take them back: the list, the count and the student's access all follow", async () => {
    const gave = await read(await personPost(appReq(`/admin/students/${STUDENT_ID}/lectures`, { ...asAdmin, body: { lessonIds: FROM_C1, give: true } }), sid));
    expect(gave.data.openCount).toBe(5);
    expect(await studentCanWatch(L(3))).toBe(true);
    setStreamVerdict(`app:${STUDENT_ID}`, L(3), { ok: true, authorized: true, resolved: null });

    const took = await read(await personPost(appReq(`/admin/students/${STUDENT_ID}/lectures`, { ...asAdmin, body: { lessonIds: FROM_C1, give: false } }), sid));
    expect(took.data.openCount).toBe(1);
    expect(took.data.held.map((h: { id: string }) => h.id)).toEqual([OWN]);
    expect(G.db.tables.lesson_grants).toEqual([]);
    for (const id of FROM_C1) expect(await studentCanWatch(id)).toBe(false);
    expect(getStreamVerdict(`app:${STUDENT_ID}`, L(3))).toBeNull();
  });

  it("refuses ids that are not lectures' ids", async () => {
    const r = await read(await personPost(appReq(`/admin/students/${STUDENT_ID}/lectures`, { ...asAdmin, body: { lessonIds: ["nope"], give: true } }), sid));
    expect(r.error?.code).toBe("bad_request");
  });
});

describe("app: a cohort's lectures", () => {
  it("share Cohort 1's lectures with Cohort 2, then stop: Cohort 2 students lose them", async () => {
    const p = params({ id: C2 });
    const first = await read(await cohortGet(appReq(`/admin/cohorts/${C2}/lectures`, asAdmin), p));
    expect(first.data).toMatchObject({ cohortName: "Cohort 2", sharedCount: 1 });
    const on = await read(await cohortPost(appReq(`/admin/cohorts/${C2}/lectures`, { ...asAdmin, body: { lessonIds: FROM_C1, shared: true } }), p));
    expect(on.data.sharedCount).toBe(5);
    expect(await studentCanWatch(L(2))).toBe(true);
    const off = await read(await cohortPost(appReq(`/admin/cohorts/${C2}/lectures`, { ...asAdmin, body: { lessonIds: FROM_C1, shared: false } }), p));
    expect(off.data.sharedCount).toBe(1);
    expect(off.data.items.filter((i: { shared: boolean }) => i.shared).map((i: { id: string }) => i.id)).toEqual([OWN]);
    expect(await studentCanWatch(L(2))).toBe(false);
    expect(await studentCanWatch(OWN)).toBe(true);
  });

  it("an unknown cohort is not found", async () => {
    const other = "c9999999-9999-4999-8999-999999999999";
    expect((await read(await cohortGet(appReq(`/admin/cohorts/${other}/lectures`, asAdmin), params({ id: other })))).error?.code).toBe("not_found");
  });
});
