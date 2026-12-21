import type * as W from "@/api/contract";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { readMyTeam, readQueue, readSchedule, readTeams, teamCalls, adminTeamCalls } from "@/clinic/teams";

describe("sample OPD teams in mock mode (student)", () => {
  beforeAll(async () => {
    await session.boot();
    await session.signIn("ananya@example.com", "pw");
    await session.choosePin("2580");
  });
  beforeEach(() => mock.reset());

  it("my team, then a same-day-every-week request, then withdrawing it", async () => {
    const mine = readMyTeam(await api.get("/clinic/opd/team"));
    expect(mine.ready).toBe(true);
    expect(mine.team?.members.length).toBeGreaterThan(1);
    expect(mine.canRequest).toBe(true);
    const asked = await teamCalls.ask({ weekday: 3, reason: "Classes on the other days" });
    expect(asked.request).toMatchObject({ weekday: 3, status: "pending" });
    expect(asked.canRequest).toBe(false);
    await expect(teamCalls.ask({ weekday: 3, reason: "Again please" })).rejects.toBeTruthy();
    const gone = await teamCalls.withdraw(asked.request!.id);
    expect(gone.request).toBeNull();
    expect(gone.canRequest).toBe(true);
  });

  it("refuses a bad day or an empty reason", async () => {
    await expect(teamCalls.ask({ weekday: 9, reason: "Some reason" })).rejects.toBeTruthy();
    await expect(teamCalls.ask({ weekday: 2, reason: "" })).rejects.toBeTruthy();
  });

  it("a student cannot reach the admin routes", async () => {
    await expect(api.get("/clinic/admin/opd/teams")).rejects.toBeTruthy();
  });
});

describe("sample OPD teams in mock mode (admin)", () => {
  beforeAll(async () => {
    await session.boot();
    await session.signIn("admin@example.com", "pw");
    await session.choosePin("2580");
  });
  beforeEach(() => mock.reset());

  it("teams, requests, schedule and times answer in the contract shape", async () => {
    const teams = readTeams(await api.get("/clinic/admin/opd/teams", { query: { cohort: "c2" } }));
    expect(teams.ready).toBe(true);
    expect(teams.teams.length).toBeGreaterThan(0);
    expect(teams.rule).toEqual({ min: 1, target: 6, max: 999 });
    expect(teams.teams.every((t) => !t.small)).toBe(true);
    const q = readQueue(await api.get("/clinic/admin/opd/day-requests", { query: { cohort: "c2", status: "pending" } }));
    expect(q.requests).toHaveLength(1);
    const sch = readSchedule(await api.get("/clinic/admin/opd/schedule", { query: { cohort: "c2" } }));
    expect(sch.teamsOn).toBe(true);
    expect(sch.days.length).toBeGreaterThan(4);
    expect(sch.days.some((d) => d.frozen)).toBe(true);
    expect(sch.pending).toEqual([]);
  });

  it("approving a request shows in what Update schedule would change, and updating clears it", async () => {
    const q = readQueue(await api.get("/clinic/admin/opd/day-requests", { query: { cohort: "c2", status: "pending" } }));
    await adminTeamCalls.decide(q.requests[0]!.id, { decision: "approve", note: "Fine" });
    const after = readSchedule(await api.get("/clinic/admin/opd/schedule", { query: { cohort: "c2" } }));
    expect(after.pending.length).toBe(1);
    const sync = await adminTeamCalls.update("c2");
    expect(sync?.notified).toBe(1);
    expect(readSchedule(await api.get("/clinic/admin/opd/schedule", { query: { cohort: "c2" } })).pending).toEqual([]);
    await expect(adminTeamCalls.decide(q.requests[0]!.id, { decision: "reject" })).rejects.toBeTruthy();
  });

  it("changes by hand: rename, lead, move; times", async () => {
    const v = readTeams(await api.get("/clinic/admin/opd/teams", { query: { cohort: "c2" } }));
    const [a, b] = v.teams;
    const r = await adminTeamCalls.change({ cohortId: "c2", action: "rename", teamId: a!.id, name: "Team Orbit" });
    expect(r.view.teams.find((t) => t.id === a!.id)?.name).toBe("Team Orbit");
    const mover = a!.members.find((m) => !m.lead)!;
    const moved = await adminTeamCalls.change({ cohortId: "c2", action: "move", userId: mover.userId, teamId: b!.id });
    expect(moved.view.teams.find((t) => t.id === b!.id)?.members.some((m) => m.userId === mover.userId)).toBe(true);
    expect(moved.sync?.notified).toBe(1);
    const times: W.ClinicBatchTimes = { morning: { start: "10:00", end: "13:00" }, evening: { start: "17:00", end: "20:00" } };
    await api.put("/clinic/admin/opd/times", { cohortId: "c2", times });
    expect(readTeams(await api.get("/clinic/admin/opd/teams", { query: { cohort: "c2" } })).times.morning.start).toBe("10:00");
    await expect(api.put("/clinic/admin/opd/times", { cohortId: "c2", times: { ...times, morning: { start: "14:00", end: "10:00" } } })).rejects.toBeTruthy();
  });

  it("the per-student tracker answers with the row and the visits", async () => {
    const d = await api.get<W.ClinicStudentDetail>("/clinic/admin/students/u-student", { query: { cohort: "c2" } });
    expect(d.row.userId).toBe("u-student");
    expect(d.visits.length).toBeGreaterThan(0);
    expect(d.sessions.length).toBeGreaterThan(0);
    await expect(api.get("/clinic/admin/students/nobody", { query: { cohort: "c2" } })).rejects.toBeTruthy();
  });
});
