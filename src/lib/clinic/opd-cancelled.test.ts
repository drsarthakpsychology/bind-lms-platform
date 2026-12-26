import { beforeEach, describe, expect, it, vi } from "vitest";

/** A cancelled OPD: its students are listed at once under "Needs an OPD day", with a suggested day, and nobody is moved without the admin. */
vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ assertSandboxCohorts: async () => undefined, currentTestScope: async () => null, sandboxRecipients: async (x: string[]) => x }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: async () => 1, notifyClinicResult: async () => ({ notified: 1, failed: 0 }) }));

import { makeTestDb } from "@/lib/app-api/test-db";
import { overview, patchSession, removeSession } from "./admin";
import { placeByHand } from "./place-by-hand";
import { adminRequests } from "./requests";
import type { RoundPlan } from "./round-plan";
import { repairPublished } from "./rounds";

const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const ROUND = "0d0d0d0d-0000-4000-8000-000000000001";
const ADMIN = "aaaaaaaa-0000-4000-8000-000000000001";
const [A, B, M] = [1, 2, 3].map((n) => `11111111-1111-4111-8111-11111111111${n}`) as [string, string, string];
const TM = "7ea00000-0000-4000-8000-000000000001";
const NOW = Date.parse("2026-11-11T05:30:00Z");
const DAYS = ["2026-11-13", "2026-11-17"];
const FRIDAY = "5e000000-0000-4000-8000-000000000001";
type Row = Record<string, unknown>;

function world(o: { seats?: number; round?: boolean; engine?: string } = {}) {
  const seats = { morning: o.seats ?? 3, evening: 0 };
  const visits = [A, B, M].flatMap((userId) => DAYS.map((date) => ({ userId, date, batch: "morning", teamKey: "m", guest: false })));
  const plan = {
    v: 1, seed: 1, visitsEach: 2,
    teams: [{ key: "m", teamId: TM, name: "Morning One", batch: "morning", leadId: M, members: [M, A, B], days: DAYS }],
    visits, people: [A, B, M].map((userId) => ({ userId, batch: "morning", teamKey: "m", gotTime: null, visits: 2, onTickedDay: 0, cases: 4, reasons: [] })), short: [], stats: {},
  } as unknown as RoundPlan;
  const db = makeTestDb(
    {
      cohorts: [{ id: COHORT, name: "Batch 2", created_at: "2026-10-01T00:00:00Z" }],
      profiles: [[A, "Asha"], [B, "Bela"], [M, "Mira"]].map(([id, name]) => ({ id, name, roll_number: null, role: "student", email: `${name}@example.com` })),
      cohort_members: [A, B, M].map((user_id) => ({ cohort_id: COHORT, user_id, added_at: "2026-11-01T00:00:00Z" })),
      clinic_opd_students: [A, B, M].map((user_id) => ({ cohort_id: COHORT, user_id, shift: "morning", on_list: true, status: "active", updated_at: "2026-11-01T00:00:00Z" })),
      clinic_opd_settings: [{ cohort_id: COHORT, ...(o.engine ? { engine_mode: o.engine } : {}), seats: Object.fromEntries([1, 2, 3, 4, 5, 6].map((d) => [String(d), seats])), cases_per_visit: 2, start_date: null, end_date: null, late_minutes: 10, holidays: [], freeze_days: 7 }],
      clinic_opd_rounds: o.round === false ? [] : [{ id: ROUND, cohort_id: COHORT, name: "Round", status: "published", start_date: "2026-11-09", end_date: "2026-11-30", params: { seats, caseTarget: 4, casesPerVisit: 2, oneTeam: true }, plan, seed: 1, lead_ids: [M], locks: {}, edits: 0, created_at: "2026-11-01T00:00:00Z", published_at: "2026-11-08T00:00:00Z", notified_at: "2026-11-08T00:00:00Z" }],
      clinic_teams: [{ id: TM, cohort_id: COHORT, name: "Morning One", batch: "morning", lead_id: M, position: 0, status: "active", chat_link: null }],
      clinic_team_members: [M, A, B].map((user_id) => ({ cohort_id: COHORT, user_id, team_id: TM })),
      clinic_opd_assignments: visits.map((x, i) => ({ id: `a5a5a5a5-0000-4000-8000-0000000000${10 + i}`, cohort_id: COHORT, user_id: x.userId, date: x.date, batch: "morning", state: "published", source: "new", kind: "regular", published_at: null, round_id: ROUND, team_id: TM })),
      clinic_opd_pairs: [A, B].map((user_id) => ({ cohort_id: COHORT, user_id, pair_id: "pair" })),
      clinic_leave_requests: [],
      clinic_attendance: [],
      clinic_timetable_slots: [],
      clinic_case_logs: [],
      clinic_sessions: DAYS.map((date, i) => ({ id: `5e000000-0000-4000-8000-00000000000${i + 1}`, slot_id: null, date, start_time: "10:00", end_time: "13:00", kind: "opd_morning", status: "scheduled", cohort_ids: [COHORT], title: "OPD", place: null, online_link: null, compulsory: true, origin: "one_off", note: null, moved_from: null })),
      clinic_opd_events: [],
      clinic_day_requests: [],
    },
    [],
    { clinic_team_members: [["cohort_id", "user_id"]], clinic_opd_events: [["id"]] },
  );
  const t = () => db.tables as Record<string, Row[]>;
  const cancel = (now = NOW) => patchSession(db, FRIDAY, { status: "cancelled" }, ADMIN, now);
  const owed = async (now = NOW) => (await adminRequests(db, COHORT, true, now)).needsDay ?? [];
  return { db, t, cancel, owed, days: () => JSON.stringify(t().clinic_opd_assignments) };
}
let w: ReturnType<typeof world>;
beforeEach(() => void (w = world()));

describe("a cancelled OPD", () => {
  it("lists its students at once, says why, suggests one day, and moves nobody", async () => {
    const before = w.days();
    expect(await w.owed()).toEqual([]);
    await w.cancel();
    const list = await w.owed();
    expect(list.map((n) => n.name).sort()).toEqual(["Asha", "Bela", "Mira"]);
    for (const n of list) expect(n).toMatchObject({ dates: [DAYS[0]], cancelled: [DAYS[0]], suggested: { batch: "morning" } });
    expect(list.every((n) => !DAYS.includes(n.suggested!.date))).toBe(true);
    // The nightly safety pass does not move them either.
    await repairPublished(w.db, COHORT, null, NOW);
    expect(w.days()).toBe(before);
    // Today shows them too.
    expect((await overview(w.db, COHORT, true, NOW)).needsDay).toHaveLength(3);
  });

  it("back on: nobody is on the list any more", async () => {
    await w.cancel();
    await patchSession(w.db, FRIDAY, { status: "scheduled" }, ADMIN, NOW);
    expect(await w.owed()).toEqual([]);
  });

  it("a seat is suggested once, and travel partners get the same day", async () => {
    w = world({ seats: 2 });
    await w.cancel();
    const day = new Map((await w.owed()).map((n) => [n.name, n.suggested?.date]));
    expect(day.get("Asha")).toBeTruthy();
    expect(day.get("Asha")).toBe(day.get("Bela"));
    expect(day.get("Mira")).not.toBe(day.get("Asha"));
  });

  it("a day given in its place, or as an extra visit, takes the student off; the rest stay, also after that day", async () => {
    await w.cancel();
    const give = (userIds: string[], more: Row = {}) => placeByHand(w.db, ROUND, { action: "add", userIds, date: "2026-11-24", batch: "morning", ok: ["time", "partner", "list", "fourth"], ...more } as never, ADMIN, NOW + 60_000);
    await give([A], { instead: { [A]: DAYS[0]! } });
    expect((await w.owed()).map((n) => n.name).sort()).toEqual(["Bela", "Mira"]);
    await give([B]);
    expect((await w.owed()).map((n) => n.name)).toEqual(["Mira"]);
    expect((await w.owed(NOW + 5 * 86_400_000)).map((n) => n.name)).toEqual(["Mira"]);
  });

  it("an extra visit they already had does not hide them", async () => {
    w.t().clinic_opd_assignments!.push({ id: "x", cohort_id: COHORT, user_id: M, date: "2026-11-24", batch: "morning", state: "published", source: "new", kind: "extra", published_at: new Date(NOW - 86_400_000).toISOString() });
    await w.cancel();
    expect((await w.owed()).map((n) => n.name)).toContain("Mira");
  });

  it("a student whose cases of that day are saved is not listed", async () => {
    const a = w.t().clinic_opd_assignments!.find((x) => x.user_id === M && x.date === DAYS[0])!;
    w.t().clinic_case_logs!.push({ id: "l", assignment_id: a.id, user_id: M, cohort_id: COHORT, date: DAYS[0], cases: 2, absent: false, note: null });
    await w.cancel();
    expect((await w.owed()).map((n) => n.name).sort()).toEqual(["Asha", "Bela"]);
  });

  it("works without a published round, with no suggestion", async () => {
    w = world({ round: false });
    await w.cancel();
    const list = await w.owed();
    expect(list).toHaveLength(3);
    expect(list[0]).not.toHaveProperty("suggested");
  });

  it("Remove on an OPD with students keeps it as Cancelled, so they are listed too", async () => {
    expect(await removeSession(w.db, FRIDAY, ADMIN, NOW)).toMatchObject({ removed: false, cancelled: true });
    expect(await w.owed()).toHaveLength(3);
  });
});
