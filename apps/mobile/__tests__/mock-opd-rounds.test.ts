import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { setRoundsMock } from "@/clinic/mock-rounds";
import { adminRoundCalls, readChangeQueue, readMyRound, readPreview, readRoundAdmin, roundCalls } from "@/clinic/rounds";

async function signInAs(email: string) {
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn(email, "pw");
  await session.choosePin("2580");
}

describe("sample OPD rounds in mock mode (student)", () => {
  beforeAll(() => signInAs("ananya@example.com"));
  beforeEach(() => mock.reset());

  it("open and not answered, then saved, then an edit keeps the first save time", async () => {
    const r = readMyRound(await api.get("/clinic/opd/round"));
    expect(r.ready).toBe(true);
    expect(r.round?.status).toBe("open");
    expect(r.pref).toBeNull();
    expect(r.canEdit).toBe(true);
    const days = r.round!.openDates;
    await expect(roundCalls.savePref({ roundId: r.round!.id, timePref: "morning", weekdays: [1], unavailable: [] })).rejects.toMatchObject({ message: "Tick at least two days." });
    const saved = await roundCalls.savePref({ roundId: r.round!.id, timePref: "morning", weekdays: [1, 3], unavailable: [days[0]!] });
    expect(saved.pref).toMatchObject({ timePref: "morning", weekdays: [1, 3], unavailable: [days[0]] });
    const again = await roundCalls.savePref({ roundId: r.round!.id, timePref: "either", weekdays: [1, 3, 5], unavailable: [] });
    expect(again.pref?.submittedAt).toBe(saved.pref?.submittedAt);
    await expect(roundCalls.savePref({ roundId: r.round!.id, timePref: "morning", weekdays: [1, 3], unavailable: days.slice(0, 9) })).rejects.toMatchObject({ message: "That is the most dates you can mark. Ask the admin if you need more." });
  });

  it("closed refuses a save", async () => {
    setRoundsMock("closed");
    const r = readMyRound(await api.get("/clinic/opd/round"));
    expect(r.round?.status).toBe("closed");
    expect(r.canEdit).toBe(false);
    await expect(roundCalls.savePref({ roundId: r.round!.id, timePref: "morning", weekdays: [1, 3], unavailable: [] })).rejects.toMatchObject({ code: "conflict" });
  });

  it("published: team, days, a change request sent and withdrawn", async () => {
    setRoundsMock("published");
    const r = readMyRound(await api.get("/clinic/opd/round"));
    expect(r.round?.status).toBe("published");
    expect(r.schedule?.team?.members.length).toBeGreaterThan(0);
    expect(r.schedule?.days.length).toBeGreaterThan(0);
    expect(r.canAskChange).toBe(true);
    const asked = await roundCalls.askChange({ kind: "date", fromDate: r.schedule!.days[0]!.date, reason: "A family wedding" });
    expect(asked.change).toMatchObject({ kind: "date", status: "pending" });
    expect(asked.canAskChange).toBe(false);
    const gone = await roundCalls.withdrawChange(asked.change!.id);
    expect(gone.change).toBeNull();
  });

  it("the next period: the published schedule and the open form in one answer", async () => {
    setRoundsMock("next");
    const r = readMyRound(await api.get("/clinic/opd/round"));
    expect(r.round?.status).toBe("open");
    expect(r.schedule?.team).toBeTruthy();
  });

  it("before the database step every read is ready false and writes are refused", async () => {
    setRoundsMock("off");
    const r = readMyRound(await api.get("/clinic/opd/round"));
    expect(r).toMatchObject({ ready: false, round: null, schedule: null });
    await expect(api.put("/clinic/opd/round/pref", { roundId: "x", timePref: "morning", weekdays: [1, 3], unavailable: [] })).rejects.toMatchObject({ code: "unavailable" });
  });

  it("a student cannot reach the admin round", async () => {
    await expect(api.get("/clinic/admin/opd/round")).rejects.toBeTruthy();
  });
});

describe("sample OPD rounds in mock mode (admin)", () => {
  beforeAll(() => signInAs("admin@example.com"));
  beforeEach(() => mock.reset());

  it("remind, close, leads, make, edit, publish (twice is a no-op), live edit", async () => {
    const a = readRoundAdmin(await api.get("/clinic/admin/opd/round", { query: { cohort: "c2" } }));
    expect(a.ready).toBe(true);
    expect(a.canWrite).toBe(true);
    const id = a.round!.id;
    expect(a.round?.open).toBe(true);
    expect((await adminRoundCalls.remind(id)).notified).toBeGreaterThan(0);
    await expect(adminRoundCalls.make(id, {})).rejects.toMatchObject({ code: "conflict" });
    const closed = await adminRoundCalls.patch(id, { action: "close" });
    expect(closed.round?.status).toBe("closed");
    await adminRoundCalls.patch(id, { action: "leads", leadIds: a.people.slice(0, 2).map((p) => p.userId) });
    const p = await adminRoundCalls.make(id, { seatsPerSession: 7 });
    expect(p.made).toBe(true);
    expect(p.status).toBe("draft");
    expect(p.stats?.time.asked).toBeGreaterThan(0);
    const t = p.teams.find((x) => x.members.length > 1)!;
    const m = t.members.find((x) => !x.lead)!;
    const led = await adminRoundCalls.edit(id, { action: "lead", teamKey: t.key, userId: m.userId });
    expect(led.edits).toBe(1);
    const pub = await adminRoundCalls.publish(id, { notify: true });
    expect(pub.already).toBe(false);
    expect(pub.notified).toBeGreaterThan(0);
    expect((await adminRoundCalls.publish(id, {})).already).toBe(true);
    const live = readPreview(await api.get(`/clinic/admin/opd/round/${id}/preview`));
    expect(live.status).toBe("published");
    const other = live.teams.find((x) => x.key !== t.key && x.teamId);
    if (other) {
      const moved = await adminRoundCalls.live(id, { action: "move", userId: m.userId, toTeamId: other.teamId!, notify: true });
      expect(moved.teams.find((x) => x.key === other.key)?.members.some((x) => x.userId === m.userId)).toBe(true);
    }
  });

  it("change requests come with ?kinds=all and are decided once", async () => {
    setRoundsMock("published");
    await signInAs("ananya@example.com");
    const r = readMyRound(await api.get("/clinic/opd/round"));
    await roundCalls.askChange({ kind: "date", fromDate: r.schedule!.days[0]!.date, reason: "Exam at college" });
    await signInAs("admin@example.com");
    const q = readChangeQueue(await api.get("/clinic/admin/opd/day-requests", { query: { cohort: "c2", kinds: "all", status: "pending" } }));
    expect(q.ready).toBe(true);
    const row = q.requests[0]!;
    expect(row.kind).toBe("date");
    await adminRoundCalls.decide(row.id, { decision: "approve", apply: { toDate: row.replacements[0]?.date ?? null } });
    await expect(adminRoundCalls.decide(row.id, { decision: "reject" })).rejects.toMatchObject({ message: "Already decided. Reload to see it." });
  });

  it("a view admin reads but cannot write", async () => {
    await signInAs("viewadmin@example.com");
    const a = readRoundAdmin(await api.get("/clinic/admin/opd/round", { query: { cohort: "c2" } }));
    expect(a.canWrite).toBe(false);
    await expect(adminRoundCalls.remind(a.round!.id)).rejects.toMatchObject({ code: "forbidden" });
    await signInAs("admin@example.com");
  });
});
