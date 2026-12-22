import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_ID, DEVICE, STUDENT_ID, appReq, noParams, params, profileRow, read } from "@/lib/app-api/test-kit";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), after: (fn: () => unknown) => void fn() }));
vi.mock("@/lib/supabase/server", async () => {
  const { G } = await import("@/lib/app-api/test-guard");
  const client = () => ({
    from: (t: string) => G.db.from(t),
    rpc: (fn: string, a?: Record<string, unknown>) => {
      const r = (G.db as unknown as { rpc?: (f: string, a?: Record<string, unknown>) => Promise<{ data: unknown; error: { code?: string; message?: string } | null }> }).rpc;
      if (typeof r === "function") return r(fn, a);
      return Promise.resolve({ data: null, error: { code: "PGRST202", message: `Could not find the function public.${fn}` } });
    },
    storage: { from: () => ({ createSignedUrl: async () => ({ data: { signedUrl: "https://storage.example/signed" }, error: null }) }) },
    auth: { admin: { signOut: async () => ({ error: null }) } },
  });
  return { createAdminClient: client, createClient: async () => client() };
});
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/lib/app-api/push", () => ({ queuePush: () => undefined }));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { weekday } from "@/lib/clinic/time";
import { GET as adminList, POST as adminCreate } from "./admin/opd/extras/route";
import { PATCH as adminPatch } from "./admin/opd/extras/[id]/route";
import { POST as allocate } from "./admin/opd/extras/[id]/allocate/route";
import { POST as release } from "./admin/opd/extras/[id]/release/route";
import { POST as decide } from "./admin/opd/extras/[id]/decide/route";
import { GET as myExtras } from "./opd/extras/route";
import { PUT as interest } from "./opd/extras/[id]/interest/route";

const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
/** Monday 21 Dec 2026, 09:00 India time. */
const NOW = Date.parse("2026-12-21T03:30:00Z");
const TODAY = "2026-12-21";
const tok = (name: string) => `${Buffer.from(name).toString("base64url")}xxxxxxxxxx.${Buffer.from(JSON.stringify({ exp: Math.floor(NOW / 1000) + 30 * 86400 })).toString("base64url")}.sig`;
const sid = (i: number) => (i === 0 ? STUDENT_ID : `5a5a5a5a-0000-4000-8000-${String(i).padStart(12, "0")}`);
const ALL = Array.from({ length: 3 }, (_, i) => sid(i));
let T: { student: string; admin: string };

type Row = Record<string, unknown>;

function seed(missing: string[] = [], extra: Record<string, Row[]> = {}) {
  resetGuard(
    {
      profiles: [
        ...ALL.map((id, i) => (id === STUDENT_ID ? profileRow() : profileRow({ id, email: `s${i}@example.com`, name: `Student ${String(i).padStart(2, "0")}`, roll_number: `R${i}` }))),
        profileRow({ id: ADMIN_ID, email: "owner@example.com", name: "Owner", role: "admin", roll_number: null }),
      ],
      app_devices: [STUDENT_ID, ADMIN_ID, sid(1), sid(2)].map((u, i) => ({ id: `d${i}`, user_id: u, device_id: DEVICE, name: "Phone", platform: "android", push_token: null, active: true, activated_at: "2026-11-01T00:00:00.000Z", last_seen_at: null })),
      cohorts: [{ id: COHORT, name: "Cohort 2", status: "active", created_at: "2026-10-01T00:00:00Z", completed_at: null }],
      cohort_members: ALL.map((u) => ({ cohort_id: COHORT, user_id: u, added_at: "2026-11-01T00:00:00Z" })),
      clinic_opd_settings: [{ cohort_id: COHORT, seats: { "1": { morning: 7, evening: 7 }, "2": { morning: 7, evening: 7 }, "3": { morning: 7, evening: 7 }, "4": { morning: 7, evening: 7 }, "5": { morning: 7, evening: 7 } }, cases_per_visit: 2, start_date: "2026-11-16", end_date: "2026-12-31", late_minutes: 10, holidays: ["2026-12-25"], freeze_days: 7, engine_mode: "off" }],
      clinic_opd_students: ALL.map((u) => ({ cohort_id: COHORT, user_id: u, status: "active", duration_key: "2m", duration_weeks: null, shift: "both", start_override: null, end_override: null })),
      clinic_opd_away: [],
      clinic_opd_assignments: [],
      clinic_case_logs: [],
      clinic_case_records: [],
      clinic_sessions: [],
      clinic_attendance: [],
      clinic_opd_events: [],
      clinic_opd_extras: [],
      clinic_opd_extra_slots: [],
      clinic_opd_extra_interests: [],
      ...extra,
    },
    missing,
  );
  T = { student: tok("s"), admin: tok("a") };
  G.users[T.student] = { id: STUDENT_ID, email: "asha@example.com" };
  G.users[T.admin] = { id: ADMIN_ID, email: "owner@example.com" };
  installExtrasRpc(TODAY);
}

/** The two database functions, in memory, following the SQL's rules. */
function installExtrasRpc(today: string) {
  const t = () => G.db.tables as Record<string, Row[]>;
  (G.db as unknown as { rpc: (fn: string, a?: Record<string, unknown>) => Promise<{ data: unknown; error: { code?: string; message?: string } | null }> }).rpc = async (fn, a = {}) => {
    if (fn === "clinic_opd_allocate_extra") {
      const extra = (t().clinic_opd_extras ?? []).find((r) => r.id === a.p_extra);
      if (!extra) return { data: { ok: false, status: "not_found" }, error: null };
      if (extra.status !== "open") return { data: { ok: false, status: "closed" }, error: null };
      const cohort = (t().cohorts ?? []).find((r) => r.id === extra.cohort_id);
      if (cohort?.completed_at) return { data: { ok: false, status: "completed" }, error: null };
      if (String(a.p_date) < today) return { data: { ok: false, status: "past" }, error: null };
      if (weekday(String(a.p_date)) === 0) return { data: { ok: false, status: "sunday" }, error: null };
      const settings = (t().clinic_opd_settings ?? []).find((r) => r.cohort_id === extra.cohort_id);
      if (settings && ((settings.holidays as string[]) ?? []).includes(String(a.p_date))) return { data: { ok: false, status: "holiday" }, error: null };
      if (!(t().cohort_members ?? []).some((m) => m.cohort_id === extra.cohort_id && m.user_id === a.p_user)) return { data: { ok: false, status: "not_member" }, error: null };
      const st = (t().clinic_opd_students ?? []).find((r) => r.cohort_id === extra.cohort_id && r.user_id === a.p_user);
      if (st && st.status !== "active") return { data: { ok: false, status: "not_active" }, error: null };
      if ((t().clinic_opd_away ?? []).some((r) => r.cohort_id === extra.cohort_id && r.user_id === a.p_user && r.date === a.p_date)) return { data: { ok: false, status: "away" }, error: null };
      const slot = (t().clinic_opd_extra_slots ?? []).find((r) => r.extra_id === a.p_extra && r.date === a.p_date && r.batch === a.p_batch);
      if (!slot) return { data: { ok: false, status: "no_slot" }, error: null };
      const used = (t().clinic_opd_assignments ?? []).filter((r) => r.extra_id === a.p_extra && r.date === a.p_date && r.batch === a.p_batch && r.state === "published").length;
      if (used >= Number(slot.capacity)) return { data: { ok: false, status: "full" }, error: null };
      if ((t().clinic_opd_assignments ?? []).some((r) => r.cohort_id === extra.cohort_id && r.user_id === a.p_user && r.date === a.p_date && r.state === "published")) return { data: { ok: false, status: "conflict" }, error: null };
      const id = crypto.randomUUID();
      (t().clinic_opd_assignments ??= []).push({ id, cohort_id: extra.cohort_id, user_id: a.p_user, date: a.p_date, batch: a.p_batch, state: "published", source: "new", origin: "admin", pinned: true, kind: "extra", extra_id: a.p_extra });
      const have = (t().clinic_opd_extra_interests ?? []).find((r) => r.extra_id === a.p_extra && r.user_id === a.p_user);
      if (have) Object.assign(have, { status: "accepted", decided_by: a.p_actor, decided_at: new Date().toISOString() });
      else (t().clinic_opd_extra_interests ??= []).push({ extra_id: a.p_extra, user_id: a.p_user, cohort_id: extra.cohort_id, status: "accepted", decided_by: a.p_actor, decided_at: new Date().toISOString(), created_at: new Date().toISOString() });
      (t().clinic_opd_events ??= []).push({ id: `ev-${(t().clinic_opd_events ?? []).length + 1}`, cohort_id: extra.cohort_id, user_id: a.p_user, entity: "assignment", entity_id: id, assignment_id: id, action: "extra_added", actor: a.p_actor, created_at: new Date().toISOString() });
      return { data: { ok: true, status: "allocated", assignmentId: id }, error: null };
    }
    if (fn === "clinic_opd_release_extra") {
      const ass = (t().clinic_opd_assignments ?? []).find((r) => r.id === a.p_assignment);
      if (!ass) return { data: { ok: false, status: "not_found" }, error: null };
      if (ass.kind !== "extra") return { data: { ok: false, status: "not_extra" }, error: null };
      if ((t().clinic_case_logs ?? []).some((l) => l.assignment_id === ass.id)) return { data: { ok: false, status: "logged" }, error: null };
      if ((t().clinic_case_records ?? []).some((r) => r.assignment_id === ass.id && r.completion !== "void")) return { data: { ok: false, status: "has_cases" }, error: null };
      if ((t().clinic_attendance ?? []).some((att) => att.user_id === ass.user_id && att.in_at)) return { data: { ok: false, status: "attended" }, error: null };
      t().clinic_opd_assignments = (t().clinic_opd_assignments ?? []).filter((r) => r.id !== ass.id);
      const interest = (t().clinic_opd_extra_interests ?? []).find((r) => r.extra_id === ass.extra_id && r.user_id === ass.user_id);
      if (interest) Object.assign(interest, { status: "withdrawn", decided_by: a.p_actor, decided_at: new Date().toISOString() });
      (t().clinic_opd_events ??= []).push({ id: `ev-${(t().clinic_opd_events ?? []).length + 1}`, cohort_id: ass.cohort_id, user_id: ass.user_id, entity: "assignment", entity_id: ass.id, assignment_id: ass.id, action: "extra_removed", actor: a.p_actor, created_at: new Date().toISOString() });
      return { data: { ok: true, status: "released" }, error: null };
    }
    return { data: null, error: { code: "PGRST202", message: `Could not find the function public.${fn}` } };
  };
}

type Fn = (r: Request, c: never) => Promise<Response>;
const get = (fn: Fn, path: string, t: string, p?: Record<string, string>) => fn(appReq(path, { token: t }), (p ? params(p) : noParams) as never).then(read);
const send = (fn: Fn, path: string, t: string, body: unknown, method = "POST", p?: Record<string, string>) => fn(appReq(path, { token: t, body, method }), (p ? params(p) : noParams) as never).then(read);
const tables = () => G.db.tables as Record<string, Row[]>;
const assignments = () => tables().clinic_opd_assignments ?? [];
const events = () => tables().clinic_opd_events ?? [];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  clearDeviceCache();
  seed();
});
afterEach(() => vi.useRealTimers());

const createOpen = async (slots: Row[] = [{ date: "2026-12-22", batch: "morning", capacity: 2 }]) => {
  const before = tables().clinic_opd_extras!.length;
  const c = await send(adminCreate, "/clinic/admin/opd/extras", T.admin, { cohortId: COHORT, title: "Saturday extra clinic", slots });
  expect(c.status).toBe(200);
  const id = String(tables().clinic_opd_extras!.find((_, i) => i >= before)!.id);
  await send(adminPatch, `/clinic/admin/opd/extras/${id}`, T.admin, { action: "open" }, "PATCH", { id });
  return id;
};

describe("OPD extra days", () => {
  it("before the database step: reads answer ready false, writes answer 503", async () => {
    seed(["clinic_opd_extras", "clinic_opd_extra_slots", "clinic_opd_extra_interests"]);
    const list = await get(adminList, `/clinic/admin/opd/extras?cohort=${COHORT}`, T.admin);
    expect(list.status).toBe(200);
    expect(list.data.ready).toBe(false);
    const mine = await get(myExtras, "/clinic/opd/extras", T.student);
    expect(mine.data.ready).toBe(false);
    expect((await send(adminCreate, "/clinic/admin/opd/extras", T.admin, { cohortId: COHORT, title: "x", slots: [{ date: "2026-12-22", batch: "morning", capacity: 2 }] })).status).toBe(503);
  });

  it("create, open, a student says interested, the admin allocates and tells them once", async () => {
    const id = await createOpen();
    // The student expresses interest.
    const put = await send(interest, `/clinic/opd/extras/${id}/interest`, T.student, { interested: true }, "PUT", { id });
    expect(put.status).toBe(200);
    expect(put.data.opportunities[0]).toMatchObject({ myInterest: "interested", title: "Saturday extra clinic" });
    // The admin allocates one of the two seats.
    const a = await send(allocate, `/clinic/admin/opd/extras/${id}/allocate`, T.admin, { userId: STUDENT_ID, date: "2026-12-22", batch: "morning" }, "POST", { id });
    expect(a.status).toBe(200);
    const day = assignments().find((x) => x.user_id === STUDENT_ID && x.kind === "extra");
    expect(day).toMatchObject({ date: "2026-12-22", batch: "morning", origin: "admin", pinned: true, kind: "extra" });
    // The interest flips to accepted and one extra_added event is written (a single notice).
    expect(tables().clinic_opd_extra_interests![0]).toMatchObject({ status: "accepted" });
    expect(events().filter((e) => e.action === "extra_added")).toHaveLength(1);
    // The admin list shows the used seat.
    expect(a.data.extras[0].slots[0]).toMatchObject({ used: 1, capacity: 2 });
    expect(a.data.extras[0].interests.accepted).toBe(1);
  });

  it("over capacity is refused as full; a second day on the same date is a conflict", async () => {
    const id = await createOpen([{ date: "2026-12-22", batch: "morning", capacity: 1 }]);
    expect((await send(allocate, `/clinic/admin/opd/extras/${id}/allocate`, T.admin, { userId: STUDENT_ID, date: "2026-12-22", batch: "morning" }, "POST", { id })).status).toBe(200);
    const full = await send(allocate, `/clinic/admin/opd/extras/${id}/allocate`, T.admin, { userId: sid(1), date: "2026-12-22", batch: "morning" }, "POST", { id });
    expect(full.status).toBe(409);
    expect(full.error!.message).toBe("That slot is full.");
    // Same date for the same student is a conflict, even on the other time of day.
    const id2 = await createOpen([{ date: "2026-12-23", batch: "morning", capacity: 2 }, { date: "2026-12-23", batch: "evening", capacity: 2 }]);
    expect((await send(allocate, `/clinic/admin/opd/extras/${id2}/allocate`, T.admin, { userId: STUDENT_ID, date: "2026-12-23", batch: "morning" }, "POST", { id: id2 })).status).toBe(200);
    const conflict = await send(allocate, `/clinic/admin/opd/extras/${id2}/allocate`, T.admin, { userId: STUDENT_ID, date: "2026-12-23", batch: "evening" }, "POST", { id: id2 });
    expect(conflict.status).toBe(409);
    expect(conflict.error!.message).toContain("already has a day");
  });

  it("holiday, away and past days are refused", async () => {
    const id = await createOpen([{ date: "2026-12-25", batch: "morning", capacity: 2 }, { date: "2026-12-23", batch: "morning", capacity: 2 }]);
    // 2026-12-25 is a holiday in the settings.
    const h = await send(allocate, `/clinic/admin/opd/extras/${id}/allocate`, T.admin, { userId: STUDENT_ID, date: "2026-12-25", batch: "morning" }, "POST", { id });
    expect(h.status).toBe(400);
    expect(h.error!.message).toBe("That date is a holiday.");
    // Away on the date.
    tables().clinic_opd_away!.push({ cohort_id: COHORT, user_id: STUDENT_ID, date: "2026-12-23", kind: "away" });
    const away = await send(allocate, `/clinic/admin/opd/extras/${id}/allocate`, T.admin, { userId: STUDENT_ID, date: "2026-12-23", batch: "morning" }, "POST", { id });
    expect(away.status).toBe(400);
    expect(away.error!.message).toBe("That student is away on that date.");
    // Past: a date before today (no slot also covers it, so add the slot).
    const pastId = await createOpen([{ date: "2026-12-20", batch: "morning", capacity: 2 }]);
    const past = await send(allocate, `/clinic/admin/opd/extras/${pastId}/allocate`, T.admin, { userId: STUDENT_ID, date: "2026-12-20", batch: "morning" }, "POST", { id: pastId });
    expect(past.status).toBe(400);
    expect(past.error!.message).toBe("That date has passed.");
  });

  it("release before a log deletes the day; after a log it refuses", async () => {
    const id = await createOpen([{ date: "2026-12-22", batch: "morning", capacity: 2 }]);
    await send(allocate, `/clinic/admin/opd/extras/${id}/allocate`, T.admin, { userId: STUDENT_ID, date: "2026-12-22", batch: "morning" }, "POST", { id });
    const day = assignments().find((x) => x.kind === "extra")!;
    // Release before any log.
    const r = await send(release, `/clinic/admin/opd/extras/${id}/release`, T.admin, { assignmentId: day.id }, "POST", { id });
    expect(r.status).toBe(200);
    expect(assignments().filter((x) => x.kind === "extra")).toHaveLength(0);
    expect(events().filter((e) => e.action === "extra_removed")).toHaveLength(1);
    // Allocate again, log cases, then release refuses.
    await send(allocate, `/clinic/admin/opd/extras/${id}/allocate`, T.admin, { userId: STUDENT_ID, date: "2026-12-22", batch: "morning" }, "POST", { id });
    const day2 = assignments().find((x) => x.kind === "extra")!;
    tables().clinic_case_logs!.push({ id: "log1", assignment_id: day2.id, user_id: STUDENT_ID, cohort_id: COHORT, date: "2026-12-22", cases: 2, absent: false, note: null });
    const logged = await send(release, `/clinic/admin/opd/extras/${id}/release`, T.admin, { assignmentId: day2.id }, "POST", { id });
    expect(logged.status).toBe(409);
    expect(logged.error!.message).toBe("Cases are already logged for that day.");
    expect(assignments().filter((x) => x.kind === "extra")).toHaveLength(1);
  });

  it("closing keeps every allocation; allocating while closed is refused", async () => {
    const id = await createOpen([{ date: "2026-12-22", batch: "morning", capacity: 2 }]);
    await send(allocate, `/clinic/admin/opd/extras/${id}/allocate`, T.admin, { userId: STUDENT_ID, date: "2026-12-22", batch: "morning" }, "POST", { id });
    await send(adminPatch, `/clinic/admin/opd/extras/${id}`, T.admin, { action: "close" }, "PATCH", { id });
    expect(assignments().filter((x) => x.kind === "extra")).toHaveLength(1);
    const again = await send(allocate, `/clinic/admin/opd/extras/${id}/allocate`, T.admin, { userId: sid(1), date: "2026-12-23", batch: "morning" }, "POST", { id });
    expect(again.status).toBe(409);
    expect(again.error!.message).toBe("That extra day is not open for allocating.");
  });

  it("decide accepts or declines a student's interest without writing a day", async () => {
    const id = await createOpen([{ date: "2026-12-22", batch: "morning", capacity: 2 }]);
    await send(interest, `/clinic/opd/extras/${id}/interest`, T.student, { interested: true }, "PUT", { id });
    const d = await send(decide, `/clinic/admin/opd/extras/${id}/decide`, T.admin, { userId: STUDENT_ID, decision: "decline" }, "POST", { id });
    expect(d.status).toBe(200);
    expect(d.data.extras[0].interests.declined).toBe(1);
    expect(assignments().filter((x) => x.kind === "extra")).toHaveLength(0);
    // The student sees their decision, not "interested".
    const mine = await get(myExtras, "/clinic/opd/extras", T.student);
    expect(mine.data.opportunities[0].myInterest).toBe("declined");
  });
});
