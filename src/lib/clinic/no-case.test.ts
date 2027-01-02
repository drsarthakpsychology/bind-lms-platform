import { beforeEach, describe, expect, it, vi } from "vitest";

const { told } = vi.hoisted(() => ({ told: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null, sandboxRecipients: async (x: string[]) => x }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: async () => 1, notifyClinicResult: async () => ({ notified: 1, failed: 0 }) }));
vi.mock("@/lib/notify/admin-waiting", () => ({ tellAdminsWaiting: (_db: unknown, x: unknown) => void told(x) }));

import { makeTestDb } from "@/lib/app-api/test-db";
import { doneRecords, doneToday } from "@/lib/today/done";
import { readRecords } from "@/lib/today/record";
import { visitCard } from "@/lib/today/cards";
import { queueRow } from "@/lib/today/web";
import { liveAttendance } from "./admin";
import { batchEndCheck } from "./batch-end";
import { certAttendance } from "./certificate-attendance";
import { cohortStudents, loadBundle, opdToMark } from "./data";
import { loadCohort } from "./engine/load";
import { opdSettings } from "./engine/server-testkit";
import { withoutLogged } from "./engine/guard";
import { decideNoCase, sendNoCase, takeBackNoCase } from "./no-case";
import { noCasePage, pageAllowed } from "./no-case-page";
import { withReached } from "./no-case-reached";
import { waitingNoCases } from "./no-case-read";
import { correctCaseLog } from "./papers/records";
import { missingPapers } from "./papers-missing";
import { reviewerFile } from "./papers/review";
import type { PaperStore } from "./papers/storage";
import { getMyLeave, getMyOpd } from "./student";
import { bulkMark } from "./tracking-admin";
import { adminVisitCases, decideVisit, myVisitCases, sendVisit, startVisitUpload, visitDecideSchema } from "./visit-cases";

const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const S = "11111111-1111-4111-8111-111111111111";
const PEER = "44444444-4444-4444-8444-444444444444";
const ADMIN = { id: "aaaaaaaa-0000-4000-8000-000000000001", role: "admin" };
const STAFF = { id: "aaaaaaaa-0000-4000-8000-000000000002", role: "view_admin" };
const DAY = "a5a5a5a5-0000-4000-8000-000000000001";
const LATER = "a5a5a5a5-0000-4000-8000-000000000002";
const OPD = "5e5e5e5e-0000-4000-8000-000000000001";
/** Friday 13 Nov 2026, 11:00 in India (the OPD was 08:00 to 10:00). */
const NOW = Date.parse("2026-11-13T05:30:00Z");
const DAY_MS = 24 * 3_600_000;
const quiet = async () => 1;
type Over = Record<string, Record<string, unknown>[]>;

function world(over: Over = {}, missing: string[] = []) {
  const db = makeTestDb(
    {
      cohorts: [{ id: COHORT, name: "Cohort 2", created_at: "2026-10-01T00:00:00Z" }],
      profiles: [...[S, PEER].map((u, i) => ({ id: u, name: `Student ${i}`, roll_number: `R${i}`, role: "student", email: `s${i}@example.com` })), { id: ADMIN.id, name: "Owner", role: "admin" }],
      cohort_members: [S, PEER].map((u) => ({ cohort_id: COHORT, user_id: u, added_at: "2026-11-01T00:00:00Z" })),
      clinic_sessions: [{ id: OPD, cohort_ids: [COHORT], slot_id: null, date: "2026-11-13", start_time: "08:00:00", end_time: "10:00:00", kind: "opd_morning", title: "OPD Morning", place: null, online_link: null, compulsory: false, status: "scheduled", origin: "one_off", note: null, moved_from: null, tracking_started_at: null }],
      clinic_opd_assignments: [
        { id: DAY, cohort_id: COHORT, user_id: S, date: "2026-11-13", batch: "morning", state: "published", source: "new", published_at: null },
        { id: LATER, cohort_id: COHORT, user_id: S, date: "2026-11-20", batch: "morning", state: "published", source: "new", published_at: null },
      ],
      clinic_case_quotas: [{ user_id: S, cohort_id: COHORT, base: 8 }],
      clinic_leave_allowances: [{ user_id: S, cohort_id: COHORT, allowance: 2 }],
      clinic_attendance: [], clinic_case_logs: [], clinic_opd_events: [], clinic_case_records: [], clinic_case_papers: [], clinic_leave_requests: [], clinic_day_taps: [], clinic_opd_away_ranges: [], staff_permissions: [], clinic_paper_waits: [],
      ...over,
    },
    ["clinic_opd_rounds", "clinic_online_marks", ...missing],
    { clinic_attendance: [["session_id", "user_id"]], clinic_opd_events: [["id"]] },
  );
  const files = new Map<string, Uint8Array>();
  const store: PaperStore = {
    signPut: async (key) => `https://r2.example/${key}`,
    head: async (key) => (files.has(key) ? { size: files.get(key)!.length, contentType: "application/pdf" } : null),
    read: async (key) => files.get(key) ?? null,
    remove: async (key) => void files.delete(key),
    signGet: async (key) => `https://r2.example/get/${key}`,
  };
  const t = () => db.tables as Over;
  const send = (note?: string, now = NOW) => sendNoCase(db, S, DAY, { ...(note ? { note } : {}) }, now);
  const pdf = async (now = NOW, client = 1) => {
    const up = await startVisitUpload(db, store, S, DAY, { clientId: `eeeeeeee-0000-4000-8000-00000000000${client}`, bytes: 20, name: "a.pdf", caseNo: 1 }, now);
    files.set(up.uploadUrl.replace("https://r2.example/", ""), new Uint8Array(Buffer.from(`%PDF-1.7\n${client}\n%%EOF`)));
    return { up, visit: await sendVisit(db, store, S, DAY, { paperIds: [up.paperId], cases: 1, detailsRemoved: true }, now) };
  };
  const decide = (body: Parameters<typeof decideNoCase>[3], now = NOW, notify: Parameters<typeof decideNoCase>[5] = quiet, who = ADMIN) => decideVisit(db, who, DAY, body, now, notify);
  const accept = (now = NOW) => decide({ decision: "accept", cases: 0 }, now);
  const quota = async (now = NOW) => (await getMyOpd(db, S, COHORT, now)).quota;
  const mine = async (now = NOW) => (await myVisitCases(db, S, COHORT, now)).visits.find((v) => v.assignmentId === DAY)!;
  const visit = async (now = NOW) => (await getMyOpd(db, S, COHORT, now)).visits.find((v) => v.assignmentId === DAY)!;
  const lists = (now = NOW) => adminVisitCases(db, ADMIN, COHORT, now);
  const live = async (now = NOW) => (await liveAttendance(db, OPD, now)).rows.find((r) => r.userId === S)!;
  return { db, store, t, send, pdf, decide, accept, quota, mine, visit, lists, live };
}
beforeEach(() => told.mockClear());

describe("I didn't get a case: the student", () => {
  it("is sent with the words, waits for the admin and counts nothing; the same again is safe and tells once", async () => {
    const w = world();
    const v = await w.send("The patient did not come");
    expect(v).toMatchObject({ state: "waiting", cases: 0, paperId: null, files: [], noCase: { note: "The patient did not come" }, canSend: true });
    await w.send("The patient did not come");
    await Promise.all([w.send("Another word"), w.send("Another word")]);
    expect(w.t().clinic_opd_events!.filter((e) => e.action === "no_case_sent")).toHaveLength(2);
    expect(told).toHaveBeenCalledTimes(1);
    expect(told).toHaveBeenCalledWith({ kind: "case_pdfs", cohortId: COHORT, userId: S, what: "Went, got no case" });
    expect(w.t().clinic_attendance).toEqual([]);
    expect(w.t().clinic_case_logs).toEqual([]);
  });

  it("the day stands as sent: not asked for, no reminder, no leave used, and what is still to do stays 8", async () => {
    const w = world();
    const next = NOW + 10 * DAY_MS;
    const auto = { papersAuto: true, papersFrom: "2026-11-01" } as never;
    expect(await missingPapers(w.db, COHORT, auto, 1, NOW + DAY_MS)).toHaveLength(1);
    await w.send();
    expect(await w.visit(NOW + DAY_MS)).toMatchObject({ state: "due", sent: true, noCase: true });
    expect(await missingPapers(w.db, COHORT, auto, 1, NOW + DAY_MS)).toEqual([]);
    expect(await w.quota(NOW + DAY_MS)).toMatchObject({ total: 8, done: 0, pending: 8 });
    expect((await getMyLeave(w.db, S, COHORT, NOW + DAY_MS)).balance.used).toBe(0);
    await w.accept();
    expect(await w.visit(NOW + DAY_MS)).toMatchObject({ state: "done", log: { cases: 0, absent: false } });
    expect((await missingPapers(w.db, COHORT, auto, 1, next)).filter((m) => m.visit.assignmentId === DAY)).toEqual([]);
    expect(await w.quota(NOW + DAY_MS)).toMatchObject({ total: 8, done: 0, pending: 8 });
  });

  it("can be taken back while it waits, and not after it is accepted", async () => {
    const w = world();
    await w.send();
    expect(await takeBackNoCase(w.db, S, DAY, NOW)).toMatchObject({ state: "to_send", canSend: true });
    await takeBackNoCase(w.db, S, DAY, NOW);
    expect((await w.lists()).waiting).toEqual([]);
    await expect(w.accept()).rejects.toThrow("The student changed this");
    await w.send();
    await w.accept();
    await expect(takeBackNoCase(w.db, S, DAY, NOW)).rejects.toThrow("already accepted");
    await expect(w.send()).rejects.toThrow("already counted");
  });

  it("a case PDF sent afterwards takes its place; the admin's old screen cannot accept the empty day any more", async () => {
    const w = world();
    await w.send("Nobody came");
    const { up, visit } = await w.pdf();
    expect(visit).toMatchObject({ state: "waiting", cases: 1, paperId: up.paperId });
    expect(visit.noCase).toBeUndefined();
    await expect(w.accept()).rejects.toThrow("The student changed this");
    expect((await w.lists()).waiting).toMatchObject([{ paperId: up.paperId, cases: 1 }]);
    await decideVisit(w.db, ADMIN, up.paperId, { decision: "accept", cases: 1, papers: [up.paperId] }, NOW, quiet);
    expect((await w.quota()).done).toBe(1);
  });

  it("not while PDFs wait; after they were sent back it may take their place", async () => {
    const w = world();
    const { up } = await w.pdf();
    await expect(w.send()).rejects.toThrow("already sent your cases");
    await decideVisit(w.db, ADMIN, up.paperId, { decision: "send_back", note: "This is not a case" }, NOW, quiet);
    expect(await w.send()).toMatchObject({ state: "waiting", cases: 0, noCase: { note: null } });
    expect(w.t().clinic_case_records!.filter((r) => r.completion !== "void")).toEqual([]);
    await w.accept();
    expect(w.t().clinic_case_logs).toMatchObject([{ cases: 0 }]);
  });

  it("taken back after PDFs were sent back: the day is sent back again, with the reason and its cases, also after the words changed", async () => {
    const w = world();
    const { up } = await w.pdf();
    await decideVisit(w.db, ADMIN, up.paperId, { decision: "send_back", note: "Page 2 is missing" }, NOW, quiet);
    await w.send("First words");
    await w.send("Other words");
    await takeBackNoCase(w.db, S, DAY, NOW);
    expect(await w.mine()).toMatchObject({ state: "sent_back", note: "Page 2 is missing", paperId: up.paperId, cases: 1, canNoCase: true });
    expect(w.t().clinic_case_records!.filter((r) => r.completion !== "void")).toHaveLength(1);
    expect((await w.lists()).sentBack).toMatchObject([{ paperId: up.paperId, note: "Page 2 is missing" }]);
    // And a new PDF still takes its place.
    expect((await w.pdf(NOW, 2)).visit).toMatchObject({ state: "waiting", cases: 1 });
  });

  it("the button shows on a day that is on, never on a cancelled one", async () => {
    expect((await world().mine()).canNoCase).toBe(true);
    expect((await world(day({ status: "cancelled" })).mine()).canNoCase).toBeUndefined();
  });

  const day = (x: Record<string, unknown>) => ({ clinic_sessions: [{ ...world().t().clinic_sessions![0], ...x }] });
  const leave = { clinic_leave_requests: [{ id: "l1", user_id: S, cohort_id: COHORT, kind: "leave", session_ids: [OPD], status: "approved", created_at: "2026-11-10T00:00:00Z" }] };
  const absent = { clinic_attendance: [{ id: "x1", session_id: OPD, user_id: S, in_at: null, out_at: null, note: null, marked_by: ADMIN.id }] };
  it.each([
    ["on leave", leave, NOW, "You had leave"],
    ["marked absent", absent, NOW, "marked absent"],
    ["cancelled", day({ status: "cancelled" }), NOW, "cancelled"],
    ["not begun yet", {}, Date.parse("2026-11-13T01:30:00Z"), "has not begun"],
    ["counted by the admin", { clinic_case_logs: [{ id: "g1", assignment_id: DAY, user_id: S, cohort_id: COHORT, date: "2026-11-13", cases: 2, absent: false, note: null, source: "admin" }] }, NOW, "already counted"],
  ] as [string, Over, number, string][])("refused for a day that is %s", async (_n, over, now, words) => {
    const w = world(over);
    await expect(w.send(undefined, now)).rejects.toThrow(words);
    expect(w.t().clinic_opd_events).toEqual([]);
  });

  it("refused for a day to come, for another student's day and with a patient's phone number", async () => {
    const w = world();
    await expect(sendNoCase(w.db, S, LATER, {}, NOW)).rejects.toThrow("on your OPD day or after it");
    await expect(sendNoCase(w.db, PEER, DAY, {}, NOW)).rejects.toMatchObject({ code: "not_found" });
    await expect(w.send("Call her on 98250 12345")).rejects.toMatchObject({ code: "bad_request" });
  });

  it("late is as with PDFs: the last date is shown, and it is still taken after it", async () => {
    const w = world();
    const late = NOW + 20 * DAY_MS;
    expect((await w.mine(late)).lastDate! < "2026-12-03").toBe(true);
    expect(await w.send(undefined, late)).toMatchObject({ state: "waiting" });
  });
});

describe("I didn't get a case: the admin", () => {
  it("stands where the papers stand: the list, the session and the count of what waits, with the words and reached", async () => {
    const w = world({ clinic_day_taps: [{ cohort_id: COHORT, user_id: S, day: "2026-11-13", reached_at: "2026-11-13T02:40:00.000Z", reached_got: "2026-11-13T02:40:00.000Z", left_at: null, left_got: null, left_later: false, not_there: false, late_minutes: null, late_until: null, late_at: null, late_got: null, keys: [], rev: 1 }] });
    await w.send("No patient came");
    const d = await withReached(w.db, await w.lists());
    expect(d.waiting).toMatchObject([{ userId: S, paperId: DAY, cases: 0, files: [], fileName: "Went, got no case", noCase: { note: "No patient came", reachedAt: "2026-11-13T02:40:00.000Z" } }]);
    expect(d.sessions).toMatchObject([{ waiting: 1, left: 0 }]);
    expect((await w.live()).visit).toMatchObject({ state: "waiting", cases: 0, paperId: DAY, files: [], noCase: { note: "No patient came" } });
    const b = await loadBundle(w.db, COHORT, undefined, { now: NOW });
    expect(opdToMark(b, (await cohortStudents(w.db, COHORT)).map((p) => p.userId), NOW)).toMatchObject([{ waiting: 1, left: 0 }]);
    expect(await waitingNoCases(w.db, [COHORT])).toHaveLength(1);
    expect(await batchEndCheck(w.db, COHORT, NOW)).toMatchObject({ canEnd: false, papersWaiting: 1 });
    // No older tool removes the day under it.
    expect(await withoutLogged(w.db, [DAY, LATER])).toEqual([LATER]);
  });

  it("Accept: present with 0 cases, the student hears it, and nothing of the day is asked again", async () => {
    const w = world();
    await w.send();
    const say = vi.fn(quiet);
    expect(await w.decide({ decision: "accept", cases: 0 }, NOW, say)).toEqual({ state: "accepted", message: "Accepted with 0 cases. Marked present." });
    expect(say).toHaveBeenCalledWith(expect.objectContaining({ userIds: [S], text: expect.stringContaining("You are marked present") }));
    expect(w.t().clinic_attendance).toMatchObject([{ session_id: OPD, user_id: S, in_at: "2026-11-13T02:30:00.000Z", out_at: "2026-11-13T04:30:00.000Z", note: "Went, got no case", marked_by: ADMIN.id }]);
    expect(w.t().clinic_case_logs).toMatchObject([{ assignment_id: DAY, cases: 0, absent: false, source: "admin" }]);
    expect(await w.mine()).toMatchObject({ state: "accepted", cases: 0, canSend: false, noCase: { note: null } });
    expect(await w.decide({ decision: "accept", cases: 0 })).toMatchObject({ message: "Already accepted." });
    await expect(w.pdf()).rejects.toThrow("already accepted");
    // The certificate: attendance goes up, cases do not.
    expect(await certAttendance(w.db, [S], NOW + 3_600_000, COHORT)).toMatchObject({ percent: { [S]: 100 }, cases: { [S]: { done: 0, needed: 8 } } });
  });

  it("Undo of Accept gives back exactly the day as it was, and it waits again", async () => {
    const w = world();
    await w.send("x y");
    await w.accept();
    await w.decide({ decision: "take_back" }, NOW + 1000);
    expect(w.t().clinic_attendance).toEqual([]);
    expect(w.t().clinic_case_logs).toEqual([]);
    expect(await w.mine()).toMatchObject({ state: "waiting", noCase: { note: "x y" } });
    await w.accept(NOW + 2000);
    expect(w.t().clinic_attendance).toHaveLength(1);
    expect((await w.lists()).accepted[0]!.earlier!.map((e) => e.decision)).toEqual(["taken_back", "accepted"]);
  });

  it("a real check-in stays, only the check-out is added; a cancelled day gives no attendance", async () => {
    const w = world({ clinic_attendance: [{ id: "m1", session_id: OPD, user_id: S, in_at: "2026-11-13T02:45:00.000Z", in_method: "manual", out_at: null, out_method: null, note: null, marked_by: ADMIN.id, updated_at: "2026-11-13T02:45:00.000Z" }] });
    await w.send();
    await w.accept();
    expect(w.t().clinic_attendance).toMatchObject([{ in_at: "2026-11-13T02:45:00.000Z", out_at: "2026-11-13T04:30:00.000Z" }]);
  });

  it("Send back needs a reason; the student sees it, can send again, and Undo lets it wait", async () => {
    const w = world();
    await w.send();
    await expect(w.decide({ decision: "send_back" })).rejects.toMatchObject({ code: "bad_request" });
    const say = vi.fn(quiet);
    await w.decide({ decision: "send_back", note: "You saw one patient. Send that PDF" }, NOW, say);
    expect(say).toHaveBeenCalledWith(expect.objectContaining({ text: expect.stringContaining("You saw one patient. Send that PDF. Send it again in OPD.") }));
    expect(await w.mine()).toMatchObject({ state: "sent_back", note: "You saw one patient. Send that PDF", canSend: true });
    expect(await w.visit(NOW + DAY_MS)).toMatchObject({ back: true, backNote: "You saw one patient. Send that PDF" });
    await w.decide({ decision: "take_back" });
    expect(await w.mine()).toMatchObject({ state: "waiting", note: null });
    await w.decide({ decision: "send_back", note: "Say more" });
    expect(await w.send("Three patients, all taken by others")).toMatchObject({ state: "waiting", noCase: { note: "Three patients, all taken by others" } });
  });

  it("an absent mark set meanwhile is never turned by itself; Absent after Accept takes the day back", async () => {
    const w = world();
    await w.send();
    await bulkMark(w.db, OPD, { userIds: [S], action: "absent" }, ADMIN.id, NOW);
    expect((await w.decide({ decision: "accept", cases: 0 })).message).toContain("You marked them absent");
    expect(w.t().clinic_attendance![0]!.in_at).toBeNull();
    await w.decide({ decision: "take_back" });
    await w.decide({ decision: "accept", cases: 0, present: true });
    expect(w.t().clinic_attendance![0]!.in_at).not.toBeNull();
    await w.decide({ decision: "absent" });
    expect(w.t().clinic_attendance![0]!.in_at).toBeNull();
    expect(w.t().clinic_case_logs).toEqual([]);
  });

  it("only who may decide papers; a number that is not 0 and a day counted by hand since are refused", async () => {
    const w = world();
    await w.send();
    await expect(w.decide({ decision: "accept", cases: 0 }, NOW, quiet, STAFF)).rejects.toMatchObject({ code: "forbidden" });
    await expect(w.decide({ decision: "accept", cases: 2 })).rejects.toThrow("The student changed this");
    await correctCaseLog(w.db, ADMIN, DAY, { cases: 1, reason: "Told me" }, NOW);
    await expect(w.accept()).rejects.toThrow("already counted");
    expect((await w.lists()).waiting).toEqual([]);
  });

  it("a day moved to another date is another day: what was sent for the old one is not about it", async () => {
    const w = world();
    await w.send();
    w.t().clinic_opd_assignments![0]!.date = "2026-11-12";
    expect((await w.mine()).noCase).toBeUndefined();
    await expect(w.accept()).rejects.toThrow("not in the schedule");
  });

  it("when a step of Accept fails nothing of it stays", async () => {
    const w = world();
    await w.send();
    const from = w.db.from.bind(w.db);
    w.db.from = ((t: string) => {
      const q = from(t) as unknown as Record<string, unknown>;
      if (t === "clinic_case_logs") q.upsert = () => ({ select: () => ({ maybeSingle: async () => ({ data: null, error: { code: "XX000", message: "no" } }) }) });
      return q;
    }) as never;
    await expect(w.accept()).rejects.toBeTruthy();
    w.db.from = from;
    expect(w.t().clinic_attendance).toEqual([]);
    expect(await w.mine()).toMatchObject({ state: "waiting" });
    await w.accept();
  });
});

describe("I didn't get a case: the planner", () => {
  // At 11:00 on a day that is still going on, so only the claim can hold the day.
  const ongoing = (over: Over = {}) => world({ clinic_sessions: [{ ...world().t().clinic_sessions![0], end_time: "13:00:00" }], clinic_opd_settings: [opdSettings({ cohort_id: COHORT, start_date: "2026-11-02" })], clinic_opd_students: [{ cohort_id: COHORT, user_id: S, status: "active", duration_key: "2m", duration_weeks: null, shift: "both", start_override: null, end_override: null }], ...over });
  const plan = async (w: ReturnType<typeof world>) => {
    const { bundle, input } = (await loadCohort(w.db, COHORT, NOW))!;
    return { attended: bundle.attended.has(DAY), inFlight: input.students.find((s) => s.userId === S)!.inFlight };
  };
  it("holds the day while it waits; an Absent mark or a Send back lets another day be given", async () => {
    const w = ongoing();
    expect((await plan(w)).attended).toBe(false);
    await w.send();
    expect((await plan(w)).attended).toBe(true);
    await bulkMark(w.db, OPD, { userIds: [S], action: "absent" }, ADMIN.id, NOW);
    expect(await plan(w)).toEqual({ attended: false, inFlight: 0 });
    const back = ongoing();
    await back.send();
    await back.decide({ decision: "send_back", note: "Say more" });
    expect(await plan(back)).toEqual({ attended: false, inFlight: 0 });
  });
});

describe("I didn't get a case: Today, the record, and older apps", () => {
  it("the card of Today and its row on the website: Accept and Send back, nothing to read", async () => {
    const w = world();
    await w.send("No patient came");
    const v = (await w.lists()).waiting[0]!;
    const c = visitCard({ now: NOW, batch: null, act: true }, v, { done: 2, total: 8 }, null)!;
    expect(c).toMatchObject({ key: `paper:${DAY}`, kind: "paper", about: { cases: 0, noCase: { note: "No patient came" } } });
    expect(c.actions.map((a) => a.key)).toEqual(["accept", "sendBack"]);
    // The very body of the button, as an app posts it.
    const { door: _d, paperId, ...body } = c.actions[0]!.body as Record<string, unknown>;
    void _d;
    expect(queueRow(c, { now: new Date(NOW).toISOString(), today: "2026-11-13" })).toMatchObject({ title: "Student 0 went, got no case", meta: expect.stringContaining("No patient came") });
    await decideVisit(w.db, ADMIN, String(paperId), visitDecideSchema.parse(body), NOW, quiet);
    expect(w.t().clinic_case_logs).toMatchObject([{ cases: 0 }]);
  });

  it("the record page and Done say it in words, with the decision that can be changed", async () => {
    const w = world();
    await w.send("No patient came");
    await w.accept();
    const [r] = await readRecords(w.db, ADMIN, [`paper:${DAY}`], NOW);
    expect(r).toMatchObject({ key: `paper:${DAY}`, title: "Student 0 went to the OPD and got no case", words: "No patient came", state: "yes", word: "Accepted", line: "You accepted this.", files: [], change: { body: { door: "paper", paperId: DAY, decision: "take_back" } } });
    expect((await doneToday(w.db, ADMIN.id, NOW, () => true)).items).toMatchObject([{ key: `paper:${DAY}`, yes: true, takeBack: { body: { paperId: DAY } } }]);
    expect(await doneRecords(w.db, ADMIN, () => true, NOW)).toMatchObject([{ key: `paper:${DAY}` }]);
  });

  it("an app that must open a PDF first gets one page with the words, behind a signed address", async () => {
    vi.stubEnv("SESSION_SECRET", "test-secret");
    const w = world();
    await w.send("No patient came \u2013 कोई नहीं");
    const link = new URL((await reviewerFile(w.db, w.store, ADMIN, DAY, false, NOW)).url);
    const q = link.searchParams;
    expect(link.pathname).toBe("/api/papers/no-case");
    expect(pageAllowed(DAY, Number(q.get("exp")), q.get("sig")!, NOW)).toBe(true);
    expect(pageAllowed(LATER, Number(q.get("exp")), q.get("sig")!, NOW)).toBe(false);
    expect(pageAllowed(DAY, Number(q.get("exp")), q.get("sig")!, NOW + 6 * 60_000)).toBe(false);
    expect(Buffer.from((await noCasePage(w.db, DAY))!).subarray(0, 5).toString()).toBe("%PDF-");
    await expect(reviewerFile(w.db, w.store, STAFF, DAY, false, NOW)).rejects.toMatchObject({ code: "forbidden" });
    await takeBackNoCase(w.db, S, DAY, NOW);
    expect(await noCasePage(w.db, DAY)).toBeNull();
    vi.unstubAllEnvs();
  });
});
