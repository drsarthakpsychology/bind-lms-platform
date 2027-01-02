import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const bell = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[], students: 0 }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: async () => ++bell.students }));
vi.mock("@/lib/app-api/push", () => ({ queuePush: () => undefined }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => ({ from: () => ({ insert: async (r: Record<string, unknown>[]) => (bell.rows.push(...r), { error: null }) }) }) }));

import { makeTestDb } from "@/lib/app-api/test-db";
import type { CallSetup } from "@/lib/app-api/contract";
import { DEFAULT_SETUP, freeDays, hoursProblem } from "./rules";
import { adminCalls, bookCall, bookSchema, cancelMyCall, decideCall, myCalls, myNextCall, remindCalls, saveSetup } from "./store";
import { dayWords, whenWords } from "./words";

/** Friday 25 Dec 2026, 14:00 in India. */
const NOW = Date.parse("2026-12-25T08:30:00Z");
const H = 3_600_000;
const [A, B, ADMIN] = [1, 2, 9].map((n) => `aaaaaaaa-0000-4000-8000-00000000000${n}`) as [string, string, string];
const setup: CallSetup = { ...DEFAULT_SETUP, noticeHours: 3, hours: [{ weekday: 5, start: "16:00", end: "18:00" }, { weekday: 6, start: "10:00", end: "10:50" }] };
const at = (iso: string) => new Date(iso).toISOString();
const SAT = at("2026-12-26T10:15:00+05:30");

function world() {
  const db = makeTestDb(
    {
      profiles: [
        { id: A, name: "Asha", role: "student", roll_number: "R1", mobile_number: "+91 98250 12345", status: "active" },
        { id: B, name: "Dev", role: "student", roll_number: "R2", mobile_number: null, status: "active" },
        { id: ADMIN, name: "Admin", role: "admin", status: "active" },
      ],
      call_settings: [{ id: true, minutes: 15, notice_hours: 3, days_ahead: 14, paused: false }],
      call_hours: setup.hours.map((h, i) => ({ id: `h${i}`, weekday: h.weekday, start_time: `${h.start}:00`, end_time: `${h.end}:00` })),
      call_days_off: [],
      call_bookings: [],
      call_notes: [],
    },
    [],
    {},
  );
  const told: { to: readonly string[]; title: string; text: string; link?: string; lock?: { title: string; body: string }; once?: string }[] = [];
  const notify = (async (n: { userIds: readonly string[]; title: string; text: string; link?: string; lock?: { title: string; body: string }; once?: string }) => told.push({ to: n.userIds, title: n.title, text: n.text, link: n.link, lock: n.lock, once: n.once })) as never;
  const book = (who: string, startsAt: string, n = 1, now = NOW) => bookCall(db, who, { startsAt, topic: "attendance", reason: "I missed two classes and want to ask", phone: "9825012345", clientId: `form-${who.slice(-1)}-${n}` }, now, notify);
  return { db, told, notify, book, t: () => db.tables as Record<string, Record<string, unknown>[]> };
}

describe("free times", () => {
  it("only inside the hours, far enough away, and never a part of a call at the end", () => {
    const [fri, sat] = freeDays(setup, [], NOW);
    // 14:00 now and 3 hours' notice: the first is 17:00.
    expect([fri!.date, fri!.times.map((t) => t.time)]).toEqual(["2026-12-25", ["17:00", "17:15", "17:30", "17:45"]]);
    expect(sat!.times.map((t) => t.time)).toEqual(["10:00", "10:15", "10:30"]);
  });
  it("a booked time, a day off and a pause take times away; hours that overlap give no double times", () => {
    const from = Date.parse(SAT);
    expect(freeDays(setup, [{ from, to: from + 15 * 60_000 }], NOW)[1]!.times.map((t) => t.time)).toEqual(["10:00", "10:30"]);
    // A longer call booked before the length was changed blocks everything it touches.
    expect(freeDays(setup, [{ from: from - 10 * 60_000, to: from + 5 * 60_000 }], NOW)[1]!.times.map((t) => t.time)).toEqual(["10:30"]);
    expect(freeDays({ ...setup, daysOff: ["2026-12-26"] }, [], NOW).map((d) => d.date)).not.toContain("2026-12-26");
    expect(freeDays({ ...setup, paused: true }, [], NOW)).toEqual([]);
    const two = freeDays({ ...setup, hours: [{ weekday: 6, start: "10:00", end: "11:00" }, { weekday: 6, start: "10:10", end: "11:10" }] }, [], NOW)[0]!;
    const starts = two.times.map((t) => Date.parse(t.startsAt));
    expect(starts.every((s, i) => !i || s - starts[i - 1]! >= 15 * 60_000)).toBe(true);
  });
  it("hours too short for one call are refused", () => {
    expect(hoursProblem([{ weekday: 1, start: "10:00", end: "10:10" }], 15)).toContain("15 minutes");
    expect(hoursProblem([{ weekday: 1, start: "11:00", end: "10:00" }], 15)).toBeTruthy();
    expect(hoursProblem(setup.hours, 15)).toBeNull();
  });
  it("says days the way people do", () => {
    expect(dayWords("2026-12-25", "2026-12-25")).toBe("Today");
    expect(whenWords(SAT, "2026-12-25")).toBe("Tomorrow, 10:15 am");
    expect(dayWords("2026-12-28", "2026-12-25")).toBe("Mon 28 Dec");
  });
});

describe("booking", () => {
  it("the notice of a personal call does not repeat the words", async () => {
    const w = world();
    await bookCall(w.db, A, { startsAt: SAT, topic: "personal", reason: "My father is in hospital", phone: "9825012345", clientId: "form-personal" }, NOW, w.notify);
    expect(w.told[0]!.text).toContain("Something personal");
    expect(JSON.stringify(w.told)).not.toContain("hospital");
  });
  it("one student holds a time; the next one is told, and no longer sees it", async () => {
    const w = world();
    expect((await myCalls(w.db, A, NOW)).phone).toBe("+91 98250 12345");
    const c = await w.book(A, SAT);
    expect(c).toMatchObject({ status: "booked", minutes: 15, canCancel: true });
    expect(w.told).toMatchObject([{ to: [ADMIN], title: "Asha booked a call", text: "Tomorrow, 10:15 am. Attendance or leave: I missed two classes and want to ask" }, { to: [A], title: "Your call is booked" }]);
    // Each opens that call, and a locked phone shows neither who, nor why, nor the number.
    expect(w.told.map((t) => t.link)).toEqual([`/admin/calls?call=${c.id}`, `/calls?call=${c.id}`]);
    expect(JSON.stringify(w.told.map((t) => t.lock))).not.toMatch(/Asha|missed|98250|9825/);
    expect(w.told.every((t) => t.lock?.body.includes("10:15 am"))).toBe(true);
    await expect(w.book(B, SAT)).rejects.toThrow("Someone just took that time");
    expect((await myCalls(w.db, B, NOW)).days.flatMap((d) => d.times.map((t) => t.startsAt))).not.toContain(SAT);
    // The same form again (a lost answer) is the same call, told once.
    expect((await w.book(A, SAT)).id).toBe(c.id);
    expect(w.t().call_bookings).toHaveLength(1);
    expect(await myNextCall(w.db, A, NOW)).toMatchObject({ open: true, startsAt: SAT });
  });
  it("both press Book in the same second: the database refuses the second", async () => {
    const w = world();
    const from = w.db.from.bind(w.db);
    vi.spyOn(w.db, "from").mockImplementation(((t: string) => {
      const q = from(t);
      return t === "call_bookings" ? new Proxy(q, { get: (o, k) => (k === "insert" ? async () => ({ data: null, error: { code: "23P01" } }) : Reflect.get(o, k, o)) }) : q;
    }) as never);
    await expect(w.book(A, SAT)).rejects.toThrow("Someone just took that time");
  });
  it("one call at a time; a time that is not offered, too soon, or a short reason is refused", async () => {
    const w = world();
    await expect(w.book(A, at("2026-12-25T16:00:00+05:30"))).rejects.toThrow("Someone just took");
    await expect(w.book(A, at("2026-12-26T03:00:00+05:30"))).rejects.toThrow("Someone just took");
    await w.book(A, SAT);
    await expect(w.book(A, at("2026-12-26T10:30:00+05:30"), 2)).rejects.toThrow("one call booked at a time");
    expect(bookSchema.safeParse({ startsAt: SAT, topic: "study", reason: "hi", phone: "9825012345", clientId: "form-1-1" }).success).toBe(false);
  });
  it("cancelling frees the time at once; another student's call cannot be cancelled", async () => {
    const w = world();
    const c = await w.book(A, SAT);
    await expect(cancelMyCall(w.db, B, c.id, NOW, w.notify)).rejects.toThrow("no longer be cancelled");
    await cancelMyCall(w.db, A, c.id, NOW, w.notify);
    expect((await w.book(B, SAT)).status).toBe("booked");
  });
  it("a call nobody wrote down does not stop the student from booking again", async () => {
    const w = world();
    await w.book(A, SAT);
    const later = Date.parse(SAT) + 2 * H;
    expect((await myCalls(w.db, A, later)).past).toMatchObject([{ status: "over" }]);
    expect((await w.book(A, at("2027-01-01T17:00:00+05:30"), 2, later)).status).toBe("booked");
  });
});

describe("the admin", () => {
  it("a booking reaches the admin's own bell, also when that account is marked as a test account", async () => {
    const { sendCallNotice } = await import("./notify");
    await sendCallNotice({ toAdmins: true, userIds: [ADMIN], title: "Asha booked a call", text: "Tomorrow <b>", sentBy: null, link: "/admin/calls", linkLabel: "Open Calls" });
    expect(bell.rows).toMatchObject([{ user_id: ADMIN, title: "Asha booked a call", body_html: expect.stringContaining("&lt;b&gt;") }]);
    expect(bell.students).toBe(0);
  });
  it("writes how it went, keeps a private note the student never gets, and can undo", async () => {
    const w = world();
    const c = await w.book(A, SAT);
    await expect(decideCall(w.db, ADMIN, { id: c.id, action: "done" }, NOW, w.notify)).rejects.toThrow("not started yet");
    const after = Date.parse(SAT) + H;
    expect((await adminCalls(w.db, true, after)).toMark).toMatchObject([{ name: "Asha", roll: "R1" }]);
    await decideCall(w.db, ADMIN, { id: c.id, action: "done" }, after, w.notify);
    await decideCall(w.db, ADMIN, { id: c.id, action: "note", text: "Worried about exams" }, after, w.notify);
    expect((await adminCalls(w.db, true, after)).past).toMatchObject([{ status: "done", note: "Worried about exams" }]);
    expect(JSON.stringify(await myCalls(w.db, A, after))).not.toContain("Worried");
    await decideCall(w.db, ADMIN, { id: c.id, action: "undo" }, after, w.notify);
    expect((await adminCalls(w.db, true, after)).toMark).toHaveLength(1);
  });
  it("a call nobody picked up: the student hears it once, under one key", async () => {
    const w = world();
    const c = await w.book(A, SAT);
    w.told.length = 0;
    const after = Date.parse(SAT) + H;
    await decideCall(w.db, ADMIN, { id: c.id, action: "done" }, after, w.notify);
    expect(w.told).toEqual([]);
    await decideCall(w.db, ADMIN, { id: c.id, action: "undo" }, after, w.notify);
    await decideCall(w.db, ADMIN, { id: c.id, action: "missed" }, after, w.notify);
    expect(w.told).toMatchObject([{ to: [A], title: "We called, you did not pick up", link: `/calls?call=${c.id}`, once: `call-missed:${c.id}` }]);
  });
  it("cancels with a reason the student gets", async () => {
    const w = world();
    const c = await w.book(A, SAT);
    await expect(decideCall(w.db, ADMIN, { id: c.id, action: "cancel" }, NOW, w.notify)).rejects.toThrow("Write the reason");
    await decideCall(w.db, ADMIN, { id: c.id, action: "cancel", text: "I am travelling." }, NOW, w.notify);
    expect(w.told.at(-1)).toMatchObject({ to: [A], title: "Your call is cancelled", text: expect.stringContaining("I am travelling.") });
    expect(w.told.at(-1)!.lock!.body).not.toContain("travelling");
    expect((await myCalls(w.db, A, NOW)).past).toMatchObject([{ status: "cancelled", cancelledBy: "admin" }]);
  });
  it("saves hours; a call already booked on a new day off stays, and it says so", async () => {
    const w = world();
    await w.book(A, SAT);
    const r = await saveSetup(w.db, ADMIN, { minutes: 10, noticeHours: 2, daysAhead: 7, paused: false, hours: [{ weekday: 1, start: "16:00", end: "17:00" }], daysOff: ["2026-12-26"] }, NOW);
    expect(r.message).toContain("1 call is still booked on a day off");
    const s = (await adminCalls(w.db, true, NOW)).setup;
    expect(s).toEqual({ minutes: 10, noticeHours: 2, daysAhead: 7, paused: false, hours: [{ weekday: 1, start: "16:00", end: "17:00" }], daysOff: ["2026-12-26"] });
  });
  it("reminds both once, within half an hour", async () => {
    const w = world();
    await w.book(A, SAT);
    w.told.length = 0;
    expect(await remindCalls(w.db, Date.parse(SAT) - 2 * H, w.notify)).toEqual({ reminded: 0 });
    expect(await remindCalls(w.db, Date.parse(SAT) - 20 * 60_000, w.notify)).toEqual({ reminded: 1 });
    expect(await remindCalls(w.db, Date.parse(SAT) - 10 * 60_000, w.notify)).toEqual({ reminded: 0 });
    expect(w.told.map((t) => t.to)).toEqual([[A], [ADMIN]]);
  });
  it("before the database step: a calm page, and no booking", async () => {
    const db = makeTestDb({ profiles: [] }, ["call_settings", "call_hours", "call_days_off", "call_bookings", "call_notes"], {});
    expect(await myCalls(db, A, NOW)).toMatchObject({ ready: false, days: [] });
    expect(await myNextCall(db, A, NOW)).toEqual({ ready: false, open: false, startsAt: null });
    expect(await remindCalls(db, NOW)).toEqual({ reminded: 0 });
  });
});
