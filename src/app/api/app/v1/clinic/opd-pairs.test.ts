import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_ID, DEVICE, STUDENT_ID, appReq, noParams, params, profileRow, read } from "@/lib/app-api/test-kit";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), after: (fn: () => unknown) => void fn() }));
// The service-role client, with the in-memory stand-in for clinic_opd_apply.
vi.mock("@/lib/supabase/server", async () => {
  const { G: g } = await import("@/lib/app-api/test-guard");
  const client = () => ({ from: (t: string) => g.db.from(t), rpc: (fn: string, a?: Record<string, unknown>) => (g.db as unknown as { rpc: (f: string, x?: Record<string, unknown>) => unknown }).rpc(fn, a), storage: { from: () => ({}) }, auth: { admin: { signOut: async () => ({ error: null }) } } });
  return { createAdminClient: client, createClient: async () => client() };
});
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/lib/app-api/push", () => ({ queuePush: () => undefined }));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { seedOpd, withApply, COHORT, sid } from "@/lib/clinic/engine/server-testkit";
import { instant } from "@/lib/clinic/time";
import { GET as boardGet } from "./admin/opd/board/route";
import { POST as pairPost } from "./admin/opd/pairs/route";
import { DELETE as pairDelete } from "./admin/opd/pairs/[userId]/route";

/** Monday 14 Dec 2026, 09:00 India time. */
const NOW = instant("2026-12-14", "09:00");
const TODAY = "2026-12-14";
const VIEW_ID = "99999999-9999-4999-8999-999999999999";
const tok = (name: string) => `${Buffer.from(name).toString("base64url")}xxxxxxxxxx.${Buffer.from(JSON.stringify({ exp: Math.floor(NOW / 1000) + 30 * 86400 })).toString("base64url")}.sig`;
type Row = Record<string, unknown>;
let T: { student: string; admin: string; view: string };
const tables = () => G.db.tables as Record<string, Row[]>;

/** Student 0 is the signed-in student (STUDENT_ID); the others are sid(1), sid(2). */
function seed(o: { settings?: Row; missing?: string[]; extra?: Record<string, Row[]> } = {}) {
  const base = seedOpd({ settings: o.settings, extra: o.extra }).tables as Record<string, Row[]>;
  const swap = (v: unknown) => (v === sid(0) ? STUDENT_ID : v);
  for (const rows of Object.values(base)) for (const r of rows) for (const k of ["user_id", "id"]) if (k in r) r[k] = swap(r[k]);
  resetGuard(
    {
      ...base,
      profiles: [
        profileRow(),
        ...[1, 2].map((i) => profileRow({ id: sid(i), email: `s${i}@example.com`, name: `Student ${i}`, roll_number: `R${i}` })),
        profileRow({ id: ADMIN_ID, email: "owner@example.com", name: "Owner", role: "admin", roll_number: null }),
        profileRow({ id: VIEW_ID, email: "view@example.com", name: "Viewer", role: "view_admin", roll_number: null }),
      ],
      app_devices: [STUDENT_ID, ADMIN_ID, VIEW_ID].map((u, i) => ({ id: `d${i}`, user_id: u, device_id: DEVICE, name: "Phone", platform: "android", push_token: null, active: true, activated_at: "2026-11-01T00:00:00.000Z", last_seen_at: null })),
      staff_permissions: [],
    },
    o.missing ?? [],
  );
  withApply(G.db, TODAY);
  T = { student: tok("s"), admin: tok("a"), view: tok("v") };
  G.users[T.student] = { id: STUDENT_ID, email: "asha@example.com" };
  G.users[T.admin] = { id: ADMIN_ID, email: "owner@example.com" };
  G.users[T.view] = { id: VIEW_ID, email: "view@example.com" };
}

type Fn = (r: Request, c: never) => Promise<Response>;
const get = (fn: Fn, path: string, t: string, p?: Record<string, string>) => fn(appReq(path, { token: t }), (p ? params(p) : noParams) as never).then(read);
const send = (fn: Fn, path: string, t: string, body: unknown, method = "POST", p?: Record<string, string>) => fn(appReq(path, { token: t, body, method }), (p ? params(p) : noParams) as never).then(read);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  clearDeviceCache();
  seed();
});
afterEach(() => vi.useRealTimers());

describe("students who travel together: admins link them, students never see or change it", () => {
  it("an admin links two students by roll number; the board shows it; the student's own answers never do", async () => {
    const r = await send(pairPost as Fn, "/clinic/admin/opd/pairs", T.admin, { cohortId: COHORT, rolls: ["r1", " R2 "] });
    expect(r.status).toBe(200);
    expect(r.data.members.map((m: { userId: string }) => m.userId).sort()).toEqual([sid(1), sid(2)].sort());
    expect(tables().clinic_opd_pairs!.map((p) => p.user_id).sort()).toEqual([sid(1), sid(2)].sort());
    // Marked for a re-plan, with history.
    expect(tables().clinic_opd_settings![0]!.dirty_reasons).toContain("pair");
    expect(tables().clinic_opd_events!.filter((e) => e.action === "pair_linked")).toHaveLength(2);
    const board = await get(boardGet as Fn, `/clinic/admin/opd/board?cohort=${COHORT}`, T.view);
    const row = board.data.rows.find((x: { userId: string }) => x.userId === sid(1));
    expect(row.travelsWith.map((m: { userId: string; roll: string }) => m.roll)).toEqual(["R2"]);
    // Unlinked students still carry an empty list, so the app offers "Link a student".
    expect(board.data.rows.find((x: { userId: string }) => x.userId === STUDENT_ID).travelsWith).toEqual([]);
    expect(Array.isArray(board.data.pairSplits)).toBe(true);
    // A student cannot link anyone, or read the board.
    expect((await send(pairPost as Fn, "/clinic/admin/opd/pairs", T.student, { cohortId: COHORT, userIds: [STUDENT_ID, sid(1)] })).status).toBe(403);
    expect((await get(boardGet as Fn, `/clinic/admin/opd/board?cohort=${COHORT}`, T.student)).status).toBe(403);
    // A View Admin reads but cannot link.
    expect((await send(pairPost as Fn, "/clinic/admin/opd/pairs", T.view, { cohortId: COHORT, userIds: [STUDENT_ID, sid(1)] })).status).toBe(403);
    // Joining: the signed-in student joins the existing group.
    const joined = await send(pairPost as Fn, "/clinic/admin/opd/pairs", T.admin, { cohortId: COHORT, userIds: [STUDENT_ID, sid(1)] });
    expect(joined.data.members).toHaveLength(3);
    expect(new Set(tables().clinic_opd_pairs!.map((p) => p.pair_id)).size).toBe(1);
  });

  it("unlinking answers the group as it was (link again to undo); a group of one is removed", async () => {
    await send(pairPost as Fn, "/clinic/admin/opd/pairs", T.admin, { cohortId: COHORT, userIds: [sid(1), sid(2)] });
    const r = await send(pairDelete as Fn, `/clinic/admin/opd/pairs/${sid(1)}?cohort=${COHORT}`, T.admin, undefined, "DELETE", { userId: sid(1) });
    expect(r.status).toBe(200);
    expect(r.data.members.map((m: { userId: string }) => m.userId).sort()).toEqual([sid(1), sid(2)].sort());
    expect(tables().clinic_opd_pairs!).toHaveLength(0);
    const again = await send(pairPost as Fn, "/clinic/admin/opd/pairs", T.admin, { cohortId: COHORT, userIds: r.data.members.map((m: { userId: string }) => m.userId) });
    expect(again.status).toBe(200);
    expect(tables().clinic_opd_pairs!).toHaveLength(2);
    expect((await send(pairDelete as Fn, `/clinic/admin/opd/pairs/${STUDENT_ID}?cohort=${COHORT}`, T.admin, undefined, "DELETE", { userId: STUDENT_ID })).status).toBe(404);
  });

  it("refuses plain: an unknown roll, one student, and students in two different groups", async () => {
    const unknown = await send(pairPost as Fn, "/clinic/admin/opd/pairs", T.admin, { cohortId: COHORT, rolls: ["R1", "R9"] });
    expect(unknown.status).toBe(404);
    expect(JSON.stringify(unknown)).toContain("roll number R9");
    expect((await send(pairPost as Fn, "/clinic/admin/opd/pairs", T.admin, { cohortId: COHORT, rolls: ["R1"] })).status).toBe(400);
    tables().clinic_opd_pairs = [
      { cohort_id: COHORT, user_id: sid(1), pair_id: "11111111-aaaa-4aaa-8aaa-000000000001" },
      { cohort_id: COHORT, user_id: STUDENT_ID, pair_id: "11111111-aaaa-4aaa-8aaa-000000000001" },
      { cohort_id: COHORT, user_id: sid(2), pair_id: "11111111-aaaa-4aaa-8aaa-000000000002" },
    ];
    const two = await send(pairPost as Fn, "/clinic/admin/opd/pairs", T.admin, { cohortId: COHORT, userIds: [sid(1), sid(2)] });
    expect(two.status).toBe(409);
    expect(JSON.stringify(two)).toContain("different travel groups");
  });

  it("before the database update nothing is linked and the board still opens", async () => {
    (G.db as unknown as { missing: Set<string> }).missing.add("clinic_opd_pairs");
    const board = await get(boardGet as Fn, `/clinic/admin/opd/board?cohort=${COHORT}`, T.admin);
    expect(board.status).toBe(200);
    const r = await send(pairPost as Fn, "/clinic/admin/opd/pairs", T.admin, { cohortId: COHORT, userIds: [sid(1), sid(2)] });
    expect(r.status).toBe(503);
    expect(JSON.stringify(r)).toContain("travel together starts once");
  });
});
