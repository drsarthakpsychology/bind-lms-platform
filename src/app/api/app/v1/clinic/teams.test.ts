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
import { weekday } from "@/lib/clinic/time";
import { clinicDb } from "@/lib/clinic/db";
import { deleteEmptyTeam } from "@/lib/clinic/teams";
import { GET as myTeam } from "./opd/team/route";
import { POST as askDay } from "./opd/day-request/route";
import { DELETE as withdraw } from "./opd/day-request/[id]/route";
import { GET as teams, PATCH as editTeam, POST as buildTeams } from "./admin/opd/teams/route";
import { PUT as saveTimes } from "./admin/opd/times/route";
import { GET as queue } from "./admin/opd/day-requests/route";
import { POST as decide } from "./admin/opd/day-requests/[id]/route";
import { GET as schedule, POST as update } from "./admin/opd/schedule/route";
import { POST as generate } from "./admin/opd/generate/route";
import { POST as publish } from "./admin/opd/publish/route";
import { PUT as setBatch } from "./admin/opd/batch/route";
import { POST as movePlan } from "./admin/opd/move/route";
import { DELETE as discard, GET as plan } from "./admin/opd/plan/route";

const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const VIEW_ID = "99999999-9999-4999-8999-999999999999";
/** Monday 16 Nov 2026, 08:05 in India. */
const NOW = Date.parse("2026-11-16T02:35:00Z");
const tok = (name: string) => `${Buffer.from(name).toString("base64url")}xxxxxxxxxx.${Buffer.from(JSON.stringify({ exp: Math.floor(NOW / 1000) + 3 * 86400 })).toString("base64url")}.sig`;

/** Twelve morning students (the first is the signed-in student) and two evening ones. */
const sid = (i: number) => (i === 0 ? STUDENT_ID : `5a5a5a5a-0000-4000-8000-${String(i).padStart(12, "0")}`);
const MORNING = Array.from({ length: 12 }, (_, i) => sid(i));
const EVENING = [sid(20), sid(21)];
let T: { student: string; admin: string; view: string; other: string };

function seed(missing: string[] = []) {
  const everyone = [...MORNING, ...EVENING];
  resetGuard(
    {
      profiles: [
        ...everyone.map((id, i) => (id === STUDENT_ID ? profileRow() : profileRow({ id, email: `s${i}@example.com`, name: `Student ${String(i).padStart(2, "0")}`, roll_number: `R${i}` }))),
        profileRow({ id: ADMIN_ID, email: "owner@example.com", name: "Owner", role: "admin", roll_number: null }),
        profileRow({ id: VIEW_ID, email: "view@example.com", name: "Viewer", role: "view_admin", roll_number: null }),
      ],
      app_devices: [STUDENT_ID, ADMIN_ID, VIEW_ID, sid(11)].map((u, i) => ({ id: `d${i}`, user_id: u, device_id: DEVICE, name: "Phone", platform: "android", push_token: null, active: true, activated_at: "2026-11-01T00:00:00.000Z", last_seen_at: null })),
      cohorts: [{ id: COHORT, name: "Cohort 2", created_at: "2026-10-01T00:00:00Z" }],
      cohort_members: everyone.map((u) => ({ cohort_id: COHORT, user_id: u, added_at: "2026-11-01T00:00:00Z" })),
      clinic_sessions: [],
      clinic_attendance: [],
      clinic_leave_allowances: [],
      clinic_leave_requests: [],
      clinic_opd_settings: [
        {
          cohort_id: COHORT,
          seats: Object.fromEntries([1, 2, 3, 4, 5].map((d) => [String(d), { morning: 7, evening: 7 }])),
          cases_per_visit: 2, start_date: "2026-11-16", end_date: "2026-12-31", late_minutes: 10, holidays: [], freeze_days: 7,
        },
      ],
      clinic_opd_prefs: [...MORNING.map((u) => ({ user_id: u, cohort_id: COHORT, batch: "morning" })), ...EVENING.map((u) => ({ user_id: u, cohort_id: COHORT, batch: "evening" }))],
      clinic_case_quotas: [],
      clinic_case_extras: [],
      clinic_opd_assignments: [],
      clinic_case_logs: [],
      clinic_teams: [],
      clinic_team_members: [],
      clinic_day_requests: [],
    },
    missing,
  );
  T = { student: tok("s"), admin: tok("a"), view: tok("v"), other: tok("o") };
  G.users[T.student] = { id: STUDENT_ID, email: "asha@example.com" };
  G.users[T.admin] = { id: ADMIN_ID, email: "owner@example.com" };
  G.users[T.view] = { id: VIEW_ID, email: "view@example.com" };
  G.users[T.other] = { id: sid(11), email: "s11@example.com" };
}

const get = (fn: (r: Request, c: never) => Promise<Response>, path: string, t: string, p?: Record<string, string>) => fn(appReq(path, { token: t }), (p ? params(p) : noParams) as never).then(read);
const send = (fn: (r: Request, c: never) => Promise<Response>, path: string, t: string, body: unknown, method = "POST", p?: Record<string, string>) =>
  fn(appReq(path, { token: t, body, method }), (p ? params(p) : noParams) as never).then(read);
const build = (leadIds: string[], batch = "morning") => send(buildTeams, "/clinic/admin/opd/teams", T.admin, { cohortId: COHORT, batch, leadIds });
const assigned = (u: string) => (G.db.tables.clinic_opd_assignments as { user_id: string; date: string; batch: string; state: string }[]).filter((a) => a.user_id === u && a.state === "published").map((a) => a.date).sort();

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  clearDeviceCache();
  seed();
});
afterEach(() => vi.useRealTimers());

describe("OPD teams before the database step", () => {
  beforeEach(() => seed(["clinic_teams", "clinic_team_members", "clinic_day_requests"]));

  it("a student sees no error: no team, default times", async () => {
    const r = await get(myTeam, "/clinic/opd/team", T.student);
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ ready: false, team: null, batch: "morning", times: { morning: { start: "11:00", end: "14:00" }, evening: { start: "17:00", end: "20:00" } } });
  });

  it("the admin sees not ready; writes answer unavailable", async () => {
    expect((await get(teams, `/clinic/admin/opd/teams?cohort=${COHORT}`, T.admin)).data.ready).toBe(false);
    expect((await get(schedule, `/clinic/admin/opd/schedule?cohort=${COHORT}`, T.admin)).data.ready).toBe(false);
    expect((await get(queue, `/clinic/admin/opd/day-requests?cohort=${COHORT}`, T.admin)).data.ready).toBe(false);
    expect((await build([STUDENT_ID, sid(1)])).status).toBe(503);
    expect((await send(askDay, "/clinic/opd/day-request", T.student, { weekday: 2, reason: "College on other days" })).status).toBe(503);
  });

  it("the old case plan still works", async () => {
    const r = await send(generate, "/clinic/admin/opd/generate", T.admin, { cohortId: COHORT });
    expect(r.status).toBe(200);
  });
});

describe("OPD teams: making teams", () => {
  it("one team per lead, evenly, with brain part names, and the schedule fills itself", async () => {
    const r = await build([STUDENT_ID, sid(6)]);
    expect(r.status).toBe(200);
    const list = r.data.view.teams as { name: string; leadId: string; members: unknown[] }[];
    expect(list.map((t) => [t.name, t.members.length])).toEqual([["Team Cortex", 6], ["Team Amygdala", 6]]);
    expect(r.data.sync.added).toBeGreaterThan(0);
    // Teams take turns: the first OPD day is one team's, the next the other's.
    const a = assigned(STUDENT_ID);
    expect(a[0]).toBe("2026-11-16");
    expect(a).not.toContain("2026-11-17");
    expect(G.db.tables.notifications!.length).toBeGreaterThan(0);
    // Running again with nobody waiting is refused, nothing reshuffled.
    const again = await build([sid(1)]);
    expect(again.status).toBe(409);
    expect(assigned(STUDENT_ID)).toEqual(a);
  });

  it("when adding members fails, no empty team is left behind", async () => {
    const from = G.db.from;
    G.db.from = ((t: string) => {
      const q = from(t) as unknown as { insert: (...a: unknown[]) => unknown };
      if (t === "clinic_team_members") q.insert = () => ({ then: (ok: (v: unknown) => unknown) => ok({ data: null, error: { code: "XX000", message: "write failed" } }) });
      return q;
    }) as typeof G.db.from;
    const r = await build([STUDENT_ID, sid(6)]);
    G.db.from = from;
    expect(r.status).toBeGreaterThanOrEqual(400);
    expect(G.db.tables.clinic_teams).toHaveLength(0);
    // The names are free: the next try uses Team Cortex again.
    const again = await build([STUDENT_ID, sid(6)]);
    expect((again.data.view.teams as { name: string }[])[0]!.name).toBe("Team Cortex");
  });

  it("one lead makes one team of any size (no minimum or maximum)", async () => {
    const r = await build([STUDENT_ID]);
    expect(r.status).toBe(200);
    const teams = (r.data.view.teams ?? []) as { members: unknown[] }[];
    expect(teams).toHaveLength(1);
    expect(teams[0]!.members).toHaveLength(12);
    expect(G.db.tables.clinic_teams).toHaveLength(1);
  });

  it("a student who joins later goes into a new team with the next name", async () => {
    await build([STUDENT_ID, sid(6)]);
    const late = "5a5a5a5a-0000-4000-8000-000000000099";
    (G.db.tables.profiles as Record<string, unknown>[]).push(profileRow({ id: late, email: "late@example.com", name: "Late Joiner", roll_number: "R99" }));
    (G.db.tables.cohort_members as Record<string, unknown>[]).push({ cohort_id: COHORT, user_id: late, added_at: "2026-11-16T00:00:00Z" });
    (G.db.tables.clinic_opd_prefs as Record<string, unknown>[]).push({ user_id: late, cohort_id: COHORT, batch: "morning" });
    const before = await get(schedule, `/clinic/admin/opd/schedule?cohort=${COHORT}`, T.admin);
    expect(before.data.unplaced).toBe(1);
    const r = await send(update, "/clinic/admin/opd/schedule", T.admin, { cohortId: COHORT });
    expect(r.status).toBe(200);
    expect(r.data.sync.newTeams).toEqual(["Team Hippocampus"]);
    const v = await get(teams, `/clinic/admin/opd/teams?cohort=${COHORT}`, T.admin);
    const t = (v.data.teams as { name: string; leadId: string | null; members: { userId: string }[] }[]).find((x) => x.name === "Team Hippocampus")!;
    expect(t.leadId).toBeNull();
    expect(t.members.map((m) => m.userId)).toEqual([late]);
  });

  it("move, change lead, rename", async () => {
    const r = await build([STUDENT_ID, sid(6)]);
    const [a, b] = r.data.view.teams as { id: string; members: { userId: string }[] }[];
    const mover = a!.members.find((m) => m.userId !== STUDENT_ID)!.userId;
    const moved = await send(editTeam, "/clinic/admin/opd/teams", T.admin, { cohortId: COHORT, action: "move", userId: mover, teamId: b!.id }, "PATCH");
    expect(moved.status).toBe(200);
    expect(moved.data.view.teams[1].members.some((m: { userId: string }) => m.userId === mover)).toBe(true);
    const lead = await send(editTeam, "/clinic/admin/opd/teams", T.admin, { cohortId: COHORT, action: "lead", userId: mover, teamId: b!.id }, "PATCH");
    expect(lead.data.view.teams[1].leadId).toBe(mover);
    const notMember = await send(editTeam, "/clinic/admin/opd/teams", T.admin, { cohortId: COHORT, action: "lead", userId: STUDENT_ID, teamId: b!.id }, "PATCH");
    expect(notMember.status).toBe(400);
    const dup = await send(editTeam, "/clinic/admin/opd/teams", T.admin, { cohortId: COHORT, action: "rename", name: "team cortex", teamId: b!.id }, "PATCH");
    expect(dup.status).toBe(409);
    const ren = await send(editTeam, "/clinic/admin/opd/teams", T.admin, { cohortId: COHORT, action: "rename", name: "Night Owls", teamId: b!.id }, "PATCH");
    expect(ren.data.view.teams[1].name).toBe("Night Owls");
  });

  it("take a student out of a team, delete an empty team, make teams again", async () => {
    const r = await build([STUDENT_ID, sid(6)]);
    const [a, b] = r.data.view.teams as { id: string; leadId: string; members: { userId: string }[] }[];
    const days = assigned(sid(6));
    const patch = (body: Record<string, unknown>, t = T.admin) => send(editTeam, "/clinic/admin/opd/teams", t, { cohortId: COHORT, ...body }, "PATCH");
    // A View Admin cannot; a team with students cannot be deleted.
    expect((await patch({ action: "remove", teamId: b!.id, userId: sid(6) }, T.view)).status).toBe(403);
    expect((await patch({ action: "delete", teamId: b!.id })).status).toBe(409);
    // Out of the team: the lead is cleared, they wait for a team, their days stay.
    const out = await patch({ action: "remove", teamId: b!.id, userId: sid(6) });
    expect(out.status).toBe(200);
    expect(out.data.sync).toBeNull();
    const team = (out.data.view.teams as { id: string; leadId: string | null; members: { userId: string }[] }[]).find((t) => t.id === b!.id)!;
    expect(team.leadId).toBeNull();
    expect(team.members.some((m) => m.userId === sid(6))).toBe(false);
    expect(out.data.view.students.find((s: { userId: string }) => s.userId === sid(6)).teamId).toBeNull();
    expect(out.data.view.waiting.find((w: { batch: string }) => w.batch === "morning").count).toBe(1);
    expect(assigned(sid(6))).toEqual(days);
    // Not in that team any more: said plainly.
    expect((await patch({ action: "remove", teamId: b!.id, userId: sid(6) })).status).toBe(409);
    // Empty the team, then delete it.
    for (const m of team.members) await patch({ action: "remove", teamId: b!.id, userId: m.userId });
    // A student moved in a moment ago (after the list was read): the delete reads again and refuses; nobody loses a team.
    G.db.tables.clinic_team_members!.push({ cohort_id: COHORT, user_id: "77777777-7777-4777-8777-777777777777", team_id: b!.id, added_by: ADMIN_ID, added_at: "2026-12-01T00:00:00Z" });
    await expect(deleteEmptyTeam(clinicDb(), COHORT, b!.id)).rejects.toMatchObject({ code: "conflict", message: "Only an empty team can be deleted. Move or take out its students first." });
    expect((G.db.tables.clinic_teams as { id: string }[]).some((t) => t.id === b!.id)).toBe(true);
    // With the database function pasted: it answers in one step; refused when not empty.
    const calls: unknown[] = [];
    const withFn = (answer: { data: unknown; error: unknown }) => Object.assign(clinicDb(), { rpc: async (fn: string, args: unknown) => (calls.push([fn, args]), answer) });
    await expect(deleteEmptyTeam(withFn({ data: "not_empty", error: null }), COHORT, b!.id)).rejects.toMatchObject({ code: "conflict" });
    expect(calls[0]).toEqual(["clinic_delete_empty_team", { p_cohort: COHORT, p_team: b!.id }]);
    await expect(deleteEmptyTeam(withFn({ data: "deleted", error: null }), COHORT, b!.id)).resolves.toBeUndefined();
    // The function said deleted, so the old path did not run (the fake table still has the team).
    expect((G.db.tables.clinic_teams as { id: string }[]).some((t) => t.id === b!.id)).toBe(true);
    // Function not pasted yet: the old path runs and still refuses a team with a student.
    await expect(deleteEmptyTeam(withFn({ data: null, error: { code: "PGRST202", message: "Could not find the function" } }), COHORT, b!.id)).rejects.toMatchObject({ code: "conflict" });
    G.db.tables.clinic_team_members = (G.db.tables.clinic_team_members as { user_id: string }[]).filter((m) => m.user_id !== "77777777-7777-4777-8777-777777777777") as never;
    const del = await patch({ action: "delete", teamId: b!.id });
    expect(del.status).toBe(200);
    expect((del.data.view.teams as { id: string }[]).map((t) => t.id)).toEqual([a!.id]);
    // The students waiting can be put into teams again.
    const again = await build([sid(6)]);
    expect(again.status).toBe(200);
    expect((again.data.view.teams as unknown[]).length).toBe(2);
    expect(again.data.view.waiting.find((w: { batch: string }) => w.batch === "morning").count).toBe(0);
  });

  it("the admin plan lists students short of visits only before teams", async () => {
    (G.db.tables.clinic_case_quotas as Record<string, unknown>[]).push({ user_id: STUDENT_ID, cohort_id: COHORT, base: 60 });
    const before = await get(plan, `/clinic/admin/opd/plan?cohort=${COHORT}`, T.admin);
    expect(before.data.short.some((x: { userId: string }) => x.userId === STUDENT_ID)).toBe(true);
    await build([STUDENT_ID, sid(6)]);
    const after = await get(plan, `/clinic/admin/opd/plan?cohort=${COHORT}`, T.admin);
    expect(after.data.short).toEqual([]);
  });

  it("the old case plan is refused once there are teams", async () => {
    await build([STUDENT_ID, sid(6)]);
    const r = await send(generate, "/clinic/admin/opd/generate", T.admin, { cohortId: COHORT });
    expect(r.status).toBe(409);
  });

  it("making teams clears an old case draft; publishing or moving the old plan is refused, discarding still works", async () => {
    // A case-based draft made before teams.
    const rows = () => G.db.tables.clinic_opd_assignments as { id: string; user_id: string; date: string; batch: string; state: string }[];
    rows().push({ id: "dddddddd-0000-4000-8000-000000000000", user_id: sid(3), date: "2026-11-18", batch: "evening", state: "draft", cohort_id: COHORT, source: "new" } as never);
    expect(rows().some((a) => a.state === "draft")).toBe(true);
    await build([STUDENT_ID, sid(6)]);
    expect(rows().some((a) => a.state === "draft")).toBe(false);
    const team = assigned(STUDENT_ID);
    // A draft that slipped in later (an old client) can never be published over the team schedule.
    rows().push({ id: "dddddddd-0000-4000-8000-000000000001", user_id: STUDENT_ID, date: "2026-12-30", batch: "evening", state: "draft", cohort_id: COHORT, source: "new" } as never);
    const pub = await send(publish, "/clinic/admin/opd/publish", T.admin, { cohortId: COHORT });
    expect(pub.status).toBe(409);
    expect(pub.error!.message).toContain("by teams");
    expect(assigned(STUDENT_ID)).toEqual(team);
    const live = rows().find((a) => a.user_id === STUDENT_ID && a.state === "published")!;
    live.id = "eeeeeeee-0000-4000-8000-000000000001";
    const mv = await send(movePlan, "/clinic/admin/opd/move", T.admin, { assignmentId: live.id, date: "2026-12-29", batch: "morning" });
    expect(mv.status).toBe(409);
    expect(assigned(STUDENT_ID)).toEqual(team);
    const del = await send(discard, `/clinic/admin/opd/plan?cohort=${COHORT}`, T.admin, undefined, "DELETE");
    expect(del.status).toBe(200);
    expect(rows().some((a) => a.state === "draft")).toBe(false);
  });

  it("changing a student's time of day moves them into the smallest team of the new time of day; only their days change", async () => {
    await build([STUDENT_ID, sid(6)]);
    await build([sid(20)], "evening");
    const rows = () => (G.db.tables.clinic_opd_assignments as { user_id: string; date: string; batch: string; state: string }[]).filter((a) => a.state === "published");
    const key = (a: { user_id: string; date: string; batch: string }) => `${a.user_id}|${a.date}|${a.batch}`;
    const before = rows();
    const n0 = (G.db.tables.notifications as unknown[]).length;
    const r = await send(setBatch, "/clinic/admin/opd/batch", T.admin, { cohortId: COHORT, userId: STUDENT_ID, batch: "evening" }, "PUT");
    expect(r.status).toBe(200);
    expect(r.data.batch).toBe("evening");
    expect(r.data.sync.newTeams).toEqual([]);
    const v = await get(teams, `/clinic/admin/opd/teams?cohort=${COHORT}`, T.admin);
    const list = v.data.teams as { name: string; batch: string; leadId: string | null; members: { userId: string }[] }[];
    expect(list).toHaveLength(3);
    const cortex = list.find((t) => t.name === "Team Cortex")!;
    expect(cortex.members.some((m) => m.userId === STUDENT_ID)).toBe(false);
    expect(cortex.leadId).toBeNull();
    const evening = list.find((t) => t.batch === "evening")!;
    expect(evening.members.map((m) => m.userId).sort()).toEqual([STUDENT_ID, ...EVENING].sort());
    // Nobody else's days change, and nobody else is told.
    const after = rows();
    expect(after.filter((a) => a.user_id !== STUDENT_ID).map(key).sort()).toEqual(before.filter((a) => a.user_id !== STUDENT_ID).map(key).sort());
    const told = (G.db.tables.notifications as { user_id: string }[]).slice(n0).map((x) => x.user_id);
    expect(told.every((u) => u === STUDENT_ID)).toBe(true);
    // Inside the freeze window the student's days stay; from its end on, they come with the evening team.
    const freezeEnd = "2026-11-23";
    const mine = (list: typeof after) => list.filter((a) => a.user_id === STUDENT_ID);
    expect(mine(after).filter((a) => a.date < freezeEnd).map(key).sort()).toEqual(mine(before).filter((a) => a.date < freezeEnd).map(key).sort());
    const later = mine(after).filter((a) => a.date >= freezeEnd);
    expect(later.length).toBeGreaterThan(0);
    const team = after.filter((a) => a.user_id === sid(20) && a.date >= freezeEnd).map((a) => `${a.date}|${a.batch}`).sort();
    expect(later.map((a) => `${a.date}|${a.batch}`).sort()).toEqual(team);
    // The same time of day again changes nothing.
    const same = await send(setBatch, "/clinic/admin/opd/batch", T.admin, { cohortId: COHORT, userId: STUDENT_ID, batch: "evening" }, "PUT");
    expect(same.data.sync).toBeUndefined();
  });

  it("ties go to the earliest made team; a new team only when there is none of that time of day", async () => {
    await build([STUDENT_ID, sid(6)]);
    // Two morning teams of 6: the evening student joins Team Cortex, the earlier one.
    const r = await send(setBatch, "/clinic/admin/opd/batch", T.admin, { cohortId: COHORT, userId: sid(20), batch: "morning" }, "PUT");
    expect(r.data.sync.newTeams).toEqual([]);
    let list = (await get(teams, `/clinic/admin/opd/teams?cohort=${COHORT}`, T.admin)).data.teams as { name: string; batch: string; members: { userId: string }[] }[];
    expect(list.find((t) => t.name === "Team Cortex")!.members.some((m) => m.userId === sid(20))).toBe(true);
    // No evening team yet: a new one is made.
    const e = await send(setBatch, "/clinic/admin/opd/batch", T.admin, { cohortId: COHORT, userId: sid(3), batch: "evening" }, "PUT");
    expect(e.data.sync.newTeams).toEqual(["Team Hippocampus"]);
    list = (await get(teams, `/clinic/admin/opd/teams?cohort=${COHORT}`, T.admin)).data.teams;
    expect(list.find((t) => t.name === "Team Hippocampus")).toMatchObject({ batch: "evening", members: [{ userId: sid(3) }] });
  });

  it("times are a cohort setting", async () => {
    const bad = await send(saveTimes, "/clinic/admin/opd/times", T.admin, { cohortId: COHORT, times: { morning: { start: "14:00", end: "11:00" }, evening: { start: "17:00", end: "20:00" } } }, "PUT");
    expect(bad.status).toBe(400);
    const ok = await send(saveTimes, "/clinic/admin/opd/times", T.admin, { cohortId: COHORT, times: { morning: { start: "10:30", end: "13:30" }, evening: { start: "17:00", end: "20:00" } } }, "PUT");
    expect(ok.data.morning).toEqual({ start: "10:30", end: "13:30" });
    expect((await get(myTeam, "/clinic/opd/team", T.student)).data.times.morning.start).toBe("10:30");
  });
});

describe("OPD teams: who sees what", () => {
  it("a student sees only their own team", async () => {
    await build([STUDENT_ID, sid(6)]);
    const me = await get(myTeam, "/clinic/opd/team", T.student);
    expect(me.data.team.name).toBe("Team Cortex");
    expect(me.data.team.lead.userId).toBe(STUDENT_ID);
    expect(me.data.team.members).toHaveLength(6);
    const ids = me.data.team.members.map((m: { userId: string }) => m.userId);
    const other = await get(myTeam, "/clinic/opd/team", T.other);
    expect(other.data.team.name).not.toBe("Team Cortex");
    expect(other.data.team.members.some((m: { userId: string }) => ids.includes(m.userId))).toBe(false);
  });

  it("students cannot read all teams, make teams, or decide requests; a View Admin reads only", async () => {
    expect((await get(teams, `/clinic/admin/opd/teams?cohort=${COHORT}`, T.student)).status).toBe(403);
    expect((await get(schedule, `/clinic/admin/opd/schedule?cohort=${COHORT}`, T.student)).status).toBe(403);
    expect((await get(queue, `/clinic/admin/opd/day-requests?cohort=${COHORT}`, T.student)).status).toBe(403);
    expect((await send(buildTeams, "/clinic/admin/opd/teams", T.student, { cohortId: COHORT, batch: "morning", leadIds: [STUDENT_ID, sid(6)] })).status).toBe(403);
    await send(askDay, "/clinic/opd/day-request", T.student, { weekday: 4, reason: "College on other days" });
    const id = (G.db.tables.clinic_day_requests![0] as { id: string }).id;
    expect((await send(decide, `/clinic/admin/opd/day-requests/${id}`, T.student, { decision: "approve" }, "POST", { id })).status).toBe(403);
    expect((await send(decide, `/clinic/admin/opd/day-requests/${id}`, T.view, { decision: "approve" }, "POST", { id })).status).toBe(403);
    expect((await get(teams, `/clinic/admin/opd/teams?cohort=${COHORT}`, T.view)).status).toBe(200);
    // Another student cannot withdraw it.
    expect((await send(withdraw, `/clinic/opd/day-request/${id}`, T.other, undefined, "DELETE", { id })).status).toBe(404);
  });
});

describe("OPD teams: fixed weekday requests", () => {
  it("ask, one at a time, approve: the student comes on that weekday from the freeze window on", async () => {
    await build([STUDENT_ID, sid(6)]);
    const before = assigned(STUDENT_ID);
    const ask = await send(askDay, "/clinic/opd/day-request", T.student, { weekday: 4, reason: "College on other days" });
    expect(ask.status).toBe(200);
    expect(ask.data).toMatchObject({ canRequest: false, request: { weekday: 4, status: "pending" } });
    expect((await send(askDay, "/clinic/opd/day-request", T.student, { weekday: 2, reason: "Another" })).status).toBe(409);
    const q = await get(queue, `/clinic/admin/opd/day-requests?cohort=${COHORT}`, T.admin);
    expect(q.data.requests).toHaveLength(1);
    expect(q.data.requests[0]).toMatchObject({ name: "Asha Rao", teamName: "Team Cortex", warning: null });
    const id = q.data.requests[0].id;
    const ok = await send(decide, `/clinic/admin/opd/day-requests/${id}`, T.admin, { decision: "approve" }, "POST", { id });
    expect(ok.status).toBe(200);
    const after = assigned(STUDENT_ID);
    const freezeEnd = "2026-11-23";
    expect(after.filter((d) => d < freezeEnd)).toEqual(before.filter((d) => d < freezeEnd));
    const later = after.filter((d) => d >= freezeEnd);
    expect(later.length).toBeGreaterThan(0);
    expect(later.every((d) => weekday(d) === 4)).toBe(true);
    // Two teams come every other day, more often than there are Thursdays: every Thursday, and the gap is reported.
    expect(later).toEqual(["2026-11-26", "2026-12-03", "2026-12-10", "2026-12-17", "2026-12-24", "2026-12-31"]);
    const s = await get(schedule, `/clinic/admin/opd/schedule?cohort=${COHORT}`, T.admin);
    expect(s.data.short).toEqual([{ userId: STUDENT_ID, name: "Asha Rao", missing: before.filter((d) => d >= freezeEnd).length - 6 }]);
    // Withdraw: back to the team's days.
    const w = await send(withdraw, `/clinic/opd/day-request/${id}`, T.student, undefined, "DELETE", { id });
    expect(w.data).toMatchObject({ canRequest: true, request: { status: "withdrawn" } });
    expect(assigned(STUDENT_ID)).toEqual(before);
  });

  it("a decision can be changed: approved to not approved gives the team's days back; and back again", async () => {
    await build([STUDENT_ID, sid(6)]);
    const before = assigned(STUDENT_ID);
    await send(askDay, "/clinic/opd/day-request", T.student, { weekday: 4, reason: "College on other days" });
    const id = (G.db.tables.clinic_day_requests![0] as { id: string }).id;
    const go = (body: Record<string, unknown>) => send(decide, `/clinic/admin/opd/day-requests/${id}`, T.admin, body, "POST", { id });
    expect((await go({ decision: "approve" })).status).toBe(200);
    const thursdays = assigned(STUDENT_ID);
    // Without `change` (an older app): still "already decided".
    const old = await go({ decision: "reject" });
    expect(old.status).toBe(409);
    expect(old.error!.message).toBe("This request was already decided.");
    expect((await go({ decision: "approve", change: true })).status).toBe(409);
    const n0 = (G.db.tables.notifications as unknown[]).length;
    const off = await go({ decision: "reject", change: true, note: "Thursdays are full" });
    expect(off.status).toBe(200);
    expect(off.data.status).toBe("rejected");
    expect(assigned(STUDENT_ID)).toEqual(before);
    const added = (G.db.tables.notifications as Record<string, unknown>[]).slice(n0);
    expect(added).toHaveLength(1);
    expect(JSON.stringify(added[0])).toContain("changed to not approved. Thursdays are full. You come with your team again.");
    const on = await go({ decision: "approve", change: true });
    expect(on.data.status).toBe("approved");
    expect(assigned(STUDENT_ID)).toEqual(thursdays);
    // Withdrawn by the student: cannot be changed.
    await send(withdraw, `/clinic/opd/day-request/${id}`, T.student, undefined, "DELETE", { id });
    expect((await go({ decision: "approve", change: true })).error!.message).toBe("The student withdrew this request.");
  });

  it("the queue warns when there is no OPD on that weekday", async () => {
    await send(askDay, "/clinic/opd/day-request", T.student, { weekday: 0, reason: "Only Sundays" });
    const q = await get(queue, `/clinic/admin/opd/day-requests?cohort=${COHORT}`, T.admin);
    expect(q.data.requests[0].warning).toContain("Sundays");
  });

  it("approving sends one notice: approved, with the new days", async () => {
    await build([STUDENT_ID, sid(6)]);
    await send(askDay, "/clinic/opd/day-request", T.student, { weekday: 4, reason: "College on other days" });
    const id = (G.db.tables.clinic_day_requests![0] as { id: string }).id;
    const notes = () => (G.db.tables.notifications as { title?: string; body?: string; text?: string; user_id?: string }[]).length;
    const n0 = notes();
    expect((await send(decide, `/clinic/admin/opd/day-requests/${id}`, T.admin, { decision: "approve" }, "POST", { id })).status).toBe(200);
    const added = (G.db.tables.notifications as Record<string, unknown>[]).slice(n0);
    expect(added).toHaveLength(1);
    const text = JSON.stringify(added[0]);
    expect(text).toContain("approved");
    expect(text).toContain("Thu, 26 Nov, 11 am to 2 pm");
  });

  it("approving a weekday with no OPD at that time of day is refused; nothing changes", async () => {
    await build([STUDENT_ID, sid(6)]);
    const before = assigned(STUDENT_ID);
    await send(askDay, "/clinic/opd/day-request", T.student, { weekday: 0, reason: "Only Sundays" });
    const id = (G.db.tables.clinic_day_requests![0] as { id: string }).id;
    const r = await send(decide, `/clinic/admin/opd/day-requests/${id}`, T.admin, { decision: "approve" }, "POST", { id });
    expect(r.status).toBe(409);
    expect(r.error!.message).toContain("no morning OPD on Sundays");
    expect((G.db.tables.clinic_day_requests![0] as { status: string }).status).toBe("pending");
    expect(assigned(STUDENT_ID)).toEqual(before);
  });

  it("when the schedule cannot update after approving, the admin is told plainly and the student gets no days notice", async () => {
    await build([STUDENT_ID, sid(6)]);
    await send(askDay, "/clinic/opd/day-request", T.student, { weekday: 4, reason: "College on other days" });
    const id = (G.db.tables.clinic_day_requests![0] as { id: string }).id;
    const from = G.db.from;
    G.db.from = ((t: string) => {
      const q = from(t) as unknown as { insert: (...a: unknown[]) => unknown };
      if (t === "clinic_opd_assignments") q.insert = () => ({ then: (ok: (v: unknown) => unknown) => ok({ data: null, error: { code: "XX000", message: "write failed" } }) });
      return q;
    }) as typeof G.db.from;
    const n0 = (G.db.tables.notifications as unknown[]).length;
    const r = await send(decide, `/clinic/admin/opd/day-requests/${id}`, T.admin, { decision: "approve" }, "POST", { id });
    G.db.from = from;
    expect(r.status).toBe(409);
    expect(r.error!.message).toBe("Approved. The schedule did not update. Press Update schedule.");
    expect((G.db.tables.clinic_day_requests![0] as { status: string }).status).toBe("approved");
    const added = (G.db.tables.notifications as unknown[]).slice(n0);
    expect(added).toHaveLength(1);
    expect(JSON.stringify(added[0])).not.toContain("Next:");
    expect(JSON.stringify(added[0])).not.toContain("days changed");
  });
});

describe("OPD teams: schedule view", () => {
  it("shows the team of each day, nothing waiting after an update", async () => {
    await build([STUDENT_ID, sid(6)]);
    const s = await get(schedule, `/clinic/admin/opd/schedule?cohort=${COHORT}`, T.admin);
    expect(s.data.teamsOn).toBe(true);
    expect(s.data.pending).toEqual([]);
    const first = s.data.days.find((d: { batch: string }) => d.batch === "morning");
    expect(first).toMatchObject({ date: "2026-11-16", team: { name: "Team Cortex" }, frozen: true });
    expect(first.people).toHaveLength(6);
    expect(s.data.overflow).toEqual([]);
  });
});
