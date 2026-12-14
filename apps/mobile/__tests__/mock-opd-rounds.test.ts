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
    // Save once: the answer locks.
    expect(saved).toMatchObject({ invited: true, locked: true, canEdit: false });
    await expect(roundCalls.savePref({ roundId: r.round!.id, timePref: "either", weekdays: [1, 3, 5], unavailable: [] })).rejects.toMatchObject({ code: "conflict", message: "Your preference is saved. Only the admin can change it now." });
  });

  it("an older server: no invited or locked, and an edit keeps the first save time", async () => {
    setRoundsMock("open", { lock: false });
    const r = readMyRound(await api.get("/clinic/opd/round"));
    expect("locked" in r).toBe(false);
    expect("invited" in r).toBe(false);
    const saved = await roundCalls.savePref({ roundId: r.round!.id, timePref: "morning", weekdays: [1, 3], unavailable: [] });
    const again = await roundCalls.savePref({ roundId: r.round!.id, timePref: "either", weekdays: [1, 3, 5], unavailable: [] });
    expect(again.pref?.submittedAt).toBe(saved.pref?.submittedAt);
    await expect(roundCalls.savePref({ roundId: r.round!.id, timePref: "morning", weekdays: [1, 3], unavailable: r.round!.openDates.slice(0, 9) })).rejects.toMatchObject({ message: "That is the most dates you can mark. Ask the admin if you need more." });
    const today = (await api.get("/clinic/today")) as Record<string, unknown>;
    expect("prefDue" in today).toBe(false);
  });

  it("not on the list: no form (the round is null), the save is refused with a plain line, and no prefDue", async () => {
    setRoundsMock("open", { invite: "others" });
    const r = readMyRound(await api.get("/clinic/opd/round"));
    expect(r).toMatchObject({ ready: true, invited: false, round: null, pref: null, canEdit: false });
    await expect(roundCalls.savePref({ roundId: "rd1", timePref: "morning", weekdays: [1, 3], unavailable: [] })).rejects.toMatchObject({ code: "forbidden", message: "This OPD round is not open for you." });
    const today = (await api.get("/clinic/today")) as { prefDue?: unknown };
    expect(today.prefDue).toBeNull();
  });

  it("on the list: prefDue says not filled until the one save", async () => {
    setRoundsMock("open", { invite: "me" });
    const t1 = (await api.get("/clinic/today")) as { prefDue?: { closesAt: string; filled: boolean } };
    expect(t1.prefDue).toMatchObject({ filled: false });
    const r = readMyRound(await api.get("/clinic/opd/round"));
    expect(r.invited).toBe(true);
    await roundCalls.savePref({ roundId: r.round!.id, timePref: "morning", weekdays: [1, 3], unavailable: [] });
    const t2 = (await api.get("/clinic/today")) as { prefDue?: { filled: boolean } };
    expect(t2.prefDue?.filled).toBe(true);
  });

  it("no list: the today answer carries no prefDue unless asked (other Home tests see no popup)", async () => {
    const t = (await api.get("/clinic/today")) as Record<string, unknown>;
    expect("prefDue" in t).toBe(false);
    setRoundsMock("open", { today: true });
    const t2 = (await api.get("/clinic/today")) as { prefDue?: { filled: boolean } };
    expect(t2.prefDue?.filled).toBe(false);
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

  it("invite by email: added, already on the list, not found, not in this cohort; then take off and clear", async () => {
    const a = readRoundAdmin(await api.get("/clinic/admin/opd/round", { query: { cohort: "c2" } }));
    expect(a.invite).toEqual({ on: false, count: 0, mode: "everyone" });
    const id = a.round!.id;
    const r1 = await adminRoundCalls.patch(id, { action: "invite", emails: ["Meera@example.com, sana@example.com\nneha@example.com; nobody@example.com meera@example.com"] });
    expect(r1.inviteResult).toEqual({ added: 2, already: 0, notFound: ["nobody@example.com"], notInCohort: ["neha@example.com"] });
    expect(r1.invite).toEqual({ on: true, count: 2, mode: "list" });
    expect(r1.answered.total).toBe(2);
    expect(r1.people.find((p) => p.userId === "u3")).toMatchObject({ invited: true, email: "meera@example.com" });
    expect(r1.people.find((p) => p.userId === "u-student")?.invited).toBe(false);
    const r2 = await adminRoundCalls.patch(id, { action: "invite", emails: ["meera@example.com"] });
    expect(r2.inviteResult).toMatchObject({ added: 0, already: 1 });
    const r3 = await adminRoundCalls.patch(id, { action: "uninvite", userIds: ["u3"] });
    expect(r3.invite).toEqual({ on: true, count: 1, mode: "list" });
    expect(r3.inviteResult).toBeUndefined();
    // List mode with an empty list: nobody sees the form.
    const r4 = await adminRoundCalls.patch(id, { action: "clearInvites" });
    expect(r4.invite).toEqual({ on: true, count: 0, mode: "list" });
    expect(r4.answered.total).toBe(0);
    await signInAs("ananya@example.com");
    expect(readMyRound(await api.get("/clinic/opd/round"))).toMatchObject({ invited: false, round: null });
    expect(((await api.get("/clinic/today")) as { prefDue?: unknown }).prefDue).toBeNull();
    await signInAs("admin@example.com");
    // Let every student answer: everyone again.
    const r5 = await adminRoundCalls.patch(id, { action: "inviteAll" });
    expect(r5.invite).toEqual({ on: false, count: 0, mode: "everyone" });
    expect(r5.answered.total).toBe(r5.people.length);
  });

  it("let them change it: one more save, then locked again", async () => {
    setRoundsMock("answered");
    await signInAs("ananya@example.com");
    const r = readMyRound(await api.get("/clinic/opd/round"));
    expect(r.locked).toBe(true);
    await signInAs("admin@example.com");
    const a = await adminRoundCalls.patch(r.round!.id, { action: "unlock", userId: "u-student" });
    expect(a.people.find((p) => p.userId === "u-student")?.locked).toBe(false);
    await signInAs("ananya@example.com");
    const open = readMyRound(await api.get("/clinic/opd/round"));
    expect(open).toMatchObject({ locked: false, canEdit: true });
    const saved = await roundCalls.savePref({ roundId: r.round!.id, timePref: "evening", weekdays: [1, 3], unavailable: [] });
    expect(saved.locked).toBe(true);
    await expect(roundCalls.savePref({ roundId: r.round!.id, timePref: "morning", weekdays: [1, 3], unavailable: [] })).rejects.toMatchObject({ code: "conflict" });
    await signInAs("admin@example.com");
  });

  it("opening: emails give a result; no emails copy the last list", async () => {
    setRoundsMock("published", { invite: "me" });
    const a = readRoundAdmin(await api.get("/clinic/admin/opd/round", { query: { cohort: "c2" } }));
    expect(a.invite?.on).toBe(true);
    const opened = await adminRoundCalls.open({ cohortId: "c2", startDate: "2099-01-04", endDate: "2099-02-04" });
    expect(opened.inviteCopied).toBe(a.invite!.count);
    expect(opened.invite).toEqual({ on: true, count: a.invite!.count, mode: "list" });
    await adminRoundCalls.patch(opened.round!.id, { action: "cancel" });
    const withEmails = await adminRoundCalls.open({ cohortId: "c2", startDate: "2099-01-04", endDate: "2099-02-04", emails: ["dev@example.com nobody@example.com"] });
    expect(withEmails.inviteResult).toEqual({ added: 1, already: 0, notFound: ["nobody@example.com"], notInCohort: [] });
    expect(withEmails.invite).toEqual({ on: true, count: 1, mode: "list" });
  });

  it("before the invite database step: invite actions are refused, the rest works", async () => {
    setRoundsMock("open", { inviteReady: false });
    const a = readRoundAdmin(await api.get("/clinic/admin/opd/round", { query: { cohort: "c2" } }));
    expect(a.invite).toBeUndefined();
    await expect(adminRoundCalls.patch(a.round!.id, { action: "invite", emails: ["meera@example.com"] })).rejects.toMatchObject({ code: "unavailable" });
    expect((await adminRoundCalls.patch(a.round!.id, { action: "close" })).round?.status).toBe("closed");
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
