/**
 * OPD end to end on the server, the way the owner runs it tonight:
 * paste the OPD list -> each student saves morning or evening and the days
 * they cannot come (single days and a stretch) -> cases per student ->
 * schedule from the OPD list answers -> make -> publish -> the student's
 * plan shows the published days, never on a day away.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_ID, DEVICE, STUDENT_ID, appReq, noParams, params, profileRow, read } from "@/lib/app-api/test-kit";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), after: (fn: () => unknown) => void fn() }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/lib/app-api/push", () => ({ queuePush: () => undefined }));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { seedOpd, withApply, COHORT, sid } from "@/lib/clinic/engine/server-testkit";
import { instant } from "@/lib/clinic/time";
import { POST as listPost } from "./admin/opd/list/route";
import { GET as checkGet } from "./opd/prefs-check/route";
import { PUT as availability } from "./opd/availability/route";
import { POST as rangeAdd } from "./opd/away-ranges/route";
import { PUT as quotas } from "./admin/opd/quotas/route";
import { POST as openRound } from "./admin/opd/round/route";
import { PATCH as patchRound } from "./admin/opd/round/[id]/route";
import { POST as make } from "./admin/opd/round/[id]/make/route";
import { POST as publish } from "./admin/opd/round/[id]/publish/route";
import { GET as myOpd } from "./opd/route";

const NOW = instant("2026-12-14", "09:00");
const TODAY = "2026-12-14";
const tok = (name: string) => `${Buffer.from(name).toString("base64url")}xxxxxxxxxx.${Buffer.from(JSON.stringify({ exp: Math.floor(NOW / 1000) + 30 * 86400 })).toString("base64url")}.sig`;
type Row = Record<string, unknown>;
type Fn = (r: Request, c: never) => Promise<Response>;
const tables = () => G.db.tables as Record<string, Row[]>;
let T: { s0: string; s1: string; s2: string; admin: string };
const ids = () => [STUDENT_ID, sid(1), sid(2)];

function seed() {
  // The OPD list cohort with OPD dates 21 Dec to 29 Jan, nobody on the list yet, nothing filled, no cases set.
  const base = seedOpd({ quota: null, settings: { engine_mode: "off", start_date: "2026-12-21", end_date: "2027-01-29" } }).tables as Record<string, Row[]>;
  const swap = (v: unknown) => (v === sid(0) ? STUDENT_ID : v);
  for (const rows of Object.values(base)) for (const r of rows) for (const k of ["user_id", "id"]) if (k in r) r[k] = swap(r[k]);
  for (const r of base.clinic_opd_students!) Object.assign(r, { on_list: null, duration_key: null, shift: null, details_locked: false });
  resetGuard({
    ...base,
    profiles: [profileRow(), ...[1, 2].map((i) => profileRow({ id: sid(i), email: `s${i}@example.com`, name: `Student ${i}`, roll_number: `R${i}` })), profileRow({ id: ADMIN_ID, email: "owner@example.com", name: "Owner", role: "admin", roll_number: null })],
    app_devices: [STUDENT_ID, sid(1), sid(2), ADMIN_ID].map((u, i) => ({ id: `d${i}`, user_id: u, device_id: DEVICE, name: "Phone", platform: "android", push_token: null, active: true, activated_at: "2026-11-01T00:00:00.000Z", last_seen_at: null })),
    staff_permissions: [],
    admin_audit_log: [],
    clinic_opd_away_ranges: [],
    clinic_teams: [],
    clinic_day_requests: [],
    clinic_opd_rounds: [],
    clinic_opd_round_prefs: [],
  });
  withApply(G.db, TODAY);
  T = { s0: tok("s0"), s1: tok("s1"), s2: tok("s2"), admin: tok("a") };
  G.users[T.s0] = { id: STUDENT_ID, email: "asha@example.com" };
  G.users[T.s1] = { id: sid(1), email: "s1@example.com" };
  G.users[T.s2] = { id: sid(2), email: "s2@example.com" };
  G.users[T.admin] = { id: ADMIN_ID, email: "owner@example.com" };
}

const get = (fn: Fn, path: string, t: string) => fn(appReq(path, { token: t }), noParams as never).then(read);
const send = (fn: Fn, path: string, t: string, body: unknown, method = "POST", p?: Record<string, string>) => fn(appReq(path, { token: t, body, method }), (p ? params(p) : noParams) as never).then(read);
const roundId = () => String(tables().clinic_opd_rounds![0]!.id);
const published = (u: string) =>
  tables()
    .clinic_opd_assignments!.filter((a) => a.user_id === u && a.state === "published")
    .map((a) => String(a.date))
    .sort();

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  clearDeviceCache();
  seed();
});
afterEach(() => vi.useRealTimers());

describe("OPD end to end: list, answers, cases, schedule from the list, publish, the student's plan", () => {
  it("runs the whole flow and keeps every student off their days away", async () => {
    // 1. The admin pastes the OPD list.
    const list = await send(listPost, "/api/app/v1/clinic/admin/opd/list", T.admin, { cohortId: COHORT, onList: true, emails: ["ASHA@example.com", "s1@example.com", "s2@example.com"] });
    expect(list.status).toBe(200);
    expect(list.data).toMatchObject({ notFound: [], notInCohort: [] });
    // 2. The must-fill pop-up asks, until morning or evening and the length are saved.
    expect((await get(checkGet, "/api/app/v1/clinic/opd/prefs-check", T.s0)).data).toMatchObject({ mustFill: true });
    const AWAY_DAYS = ["2026-12-23", "2027-01-06", "2027-01-20"];
    const s0 = await send(availability, "/api/app/v1/clinic/opd/availability", T.s0, { durationKey: "other", durationWeeks: 6, shift: "morning", away: AWAY_DAYS }, "PUT");
    expect(s0.status).toBe(200);
    expect((await get(checkGet, "/api/app/v1/clinic/opd/prefs-check", T.s0)).data).toMatchObject({ mustFill: false });
    // A stretch away, inside the OPD dates.
    const stretch = await send(rangeAdd, "/api/app/v1/clinic/opd/away-ranges", T.s0, { from: "2027-01-25", to: "2027-01-29" });
    expect(stretch.status).toBe(200);
    for (const [t, shift] of [[T.s1, "morning"], [T.s2, "evening"]] as const) {
      expect((await send(availability, "/api/app/v1/clinic/opd/availability", t, { durationKey: "other", durationWeeks: 6, shift }, "PUT")).status).toBe(200);
    }
    // 3. Cases per student (Arrange).
    expect((await send(quotas, "/api/app/v1/clinic/admin/opd/quotas", T.admin, { cohortId: COHORT, base: 4 }, "PUT")).status).toBe(200);
    // 4. Schedule from the OPD list answers: closed at once, nobody asked again.
    const open = await send(openRound, "/api/app/v1/clinic/admin/opd/round", T.admin, { cohortId: COHORT, startDate: "2026-12-21", endDate: "2027-01-29", fromList: true });
    expect(open.status).toBe(200);
    expect(open.data.round.status).toBe("closed");
    expect(open.data.answered).toMatchObject({ count: 3, total: 3 });
    const me = open.data.people.find((p: Row) => p.userId === STUDENT_ID);
    expect(me).toMatchObject({ answered: true, timePref: "morning" });
    for (const d of [...AWAY_DAYS, "2027-01-25", "2027-01-29"]) expect(me.awayDates).toContain(d);
    expect((await send(patchRound, `/clinic/admin/opd/round/${roundId()}`, T.admin, { action: "leads", leadIds: [STUDENT_ID, sid(2)] }, "PATCH", { id: roundId() })).status).toBe(200);
    // Make, then publish.
    const made = await send(make, `/clinic/admin/opd/round/${roundId()}/make`, T.admin, {}, "POST", { id: roundId() });
    expect(made.status).toBe(200);
    const pub = await send(publish, `/clinic/admin/opd/round/${roundId()}/publish`, T.admin, {}, "POST", { id: roundId() });
    expect(pub.status).toBe(200);
    // 5. Every student has OPD days, none on a day away.
    const mine = published(STUDENT_ID);
    expect(mine.length).toBeGreaterThan(0);
    for (const d of mine) {
      expect(AWAY_DAYS).not.toContain(d);
      expect(d >= "2027-01-25" && d <= "2027-01-29").toBe(false);
      expect(d >= "2026-12-21" && d <= "2027-01-29").toBe(true);
    }
    for (const u of ids()) expect(published(u).length).toBeGreaterThan(0);
    // 6. The student's plan shows exactly the published days (the whole schedule).
    const plan = await get(myOpd, "/api/app/v1/clinic/opd", T.s0);
    expect(plan.status).toBe(200);
    const shown = (plan.data.plan?.schedule ?? plan.data.visits.map((v: Row) => ({ date: v.date }))).map((x: Row) => String(x.date)).sort();
    expect(shown).toEqual(mine);
  });
});
