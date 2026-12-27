/** The admin side against the real server's addresses and mockAnswers (src/app/api/app/v1): what is sent, and how it is read. */
type Call = { method: string; path: string; body?: unknown };
const mockCalls: Call[] = [];
const mockAnswers: Record<string, unknown> = {};
jest.mock("@/auth", () => {
  const run = (method: string) => async (path: string, a?: unknown, b?: unknown) => {
    const opts = (method === "GET" || method === "DELETE" ? a : b) as { query?: Record<string, unknown> } | undefined;
    const q = Object.entries(opts?.query ?? {}).filter(([, v]) => v !== undefined && v !== null);
    mockCalls.push({ method, path, ...(method === "GET" || method === "DELETE" ? {} : { body: a }) });
    const key = `${method} ${path}`;
    const v = mockAnswers[q.length ? `${key}?${q.map(([k, x]) => `${k}=${String(x)}`).join("&")}` : key] ?? mockAnswers[key];
    if (v instanceof Error) throw v;
    if (v === undefined) throw new (jest.requireActual("@/api/errors") as typeof import("@/api/errors")).ApiFailure("not_found", "Not there", 404);
    return v;
  };
  return { ...jest.requireActual("@/auth"), api: { get: run("GET"), post: run("POST"), put: run("PUT"), patch: run("PATCH"), del: run("DELETE"), serverNow: () => Date.parse("2026-12-27T04:00:00Z") }};
});
import { ApiFailure } from "@/api/errors";
import { cohortStore } from "@/clinic/api";
import type { AdminSession } from "@/clinic/contract";
import { changeSeries } from "@/next/api/teaching";
import { chooseBatch } from "@/next/api/focus";
import { addAdmin, closedFrom, setClosed } from "@/next/api/settings";
import { emailParts, opdGroups, sendMessage, type NewMessage } from "@/next/api/messages";
import { liveOpd, withSeats } from "@/next/api/opd-live";
import { liveStudents, reflectionsOf, runningFirst } from "@/next/api/students-live";
import { act } from "@/next/opd/parts";
import { takeBack, undoStore } from "@/next/undo";

const flush = async () => {
  for (let i = 0; i < 40; i++) await Promise.resolve();
};
beforeEach(() => {
  mockCalls.length = 0;
  for (const k of Object.keys(mockAnswers)) delete mockAnswers[k];
  cohortStore.set({ id: "b1" });
  undoStore.set({ list: [] });
});
const sent = (method: string, path: string) => mockCalls.filter((c) => c.method === method && c.path === path);

test("closing the app sends the server's own words and reads its answer", async () => {
  mockAnswers["PUT /admin/closed"] = { v: 1, closed: true, message: "Back soon", backAt: null, since: "2026-12-27T03:00:00Z", students: 90, usingNow: 4, warnings: ["OPD starts at 5:00 pm."] };
  const r = await setClosed({ closed: true, message: "Back soon", backAt: null, anyway: true });
  expect(r).toEqual({ closed: { since: "2026-12-27T03:00:00Z", message: "Back soon", backAt: null }, message: "Back soon", students: 90, online: 4, running: ["OPD starts at 5:00 pm"] });
  expect(closedFrom({ v: 1, closed: false, message: "x", backAt: null, since: null, students: 1, usingNow: 0, warnings: [] }).closed).toBeNull();
});

test("an address of a student is asked about first, then sent with studentToo", async () => {
  mockAnswers["POST /admin/admins"] = new ApiFailure("conflict", "Riya is a student here.", 409, { reason: "is_student", name: "Riya Shah" });
  expect(await addAdmin({ email: "r@x.in", role: "view_admin" })).toEqual({ needs: "student", name: "Riya Shah" });
  mockAnswers["POST /admin/admins"] = { added: true };
  expect(await addAdmin({ email: "r@x.in", role: "view_admin", studentToo: true })).toEqual({ needs: null, email: "r@x.in", link: null });
  expect(mockCalls[1]!.body).toEqual({ email: "r@x.in", role: "view_admin", studentToo: true });
});

const msg = (o: Partial<NewMessage>): NewMessage => ({ to: { kind: "people", ids: ["u1"] }, title: "T", text: "W", email: false, tomorrow: false, askRead: false, toWords: "1 student", ...o });
test("a message for tomorrow is never sent today, and a designed email speaks the server's parts", async () => {
  mockAnswers["POST /admin/messages"] = { sent: 0, batchId: null };
  await sendMessage(msg({ tomorrow: true, to: { kind: "owes", owes: "pdf", ids: ["u1"] } }));
  expect(mockCalls[0]).toMatchObject({ path: "/admin/messages", body: { to: "students", userIds: ["u1"], title: "T", body: "W", when: "tomorrow_9" } });
  mockAnswers["POST /admin/emails/designed"] = { sent: 1, waiting: 2, failed: 0, alreadySent: 0 };
  const design = { subject: "Hi {first_name}", parts: [{ id: "1", kind: "heading" as const, text: "Dear {name}" }, { id: "2", kind: "facts" as const, rows: [{ name: "Day", value: "Monday" }, { name: "Time", value: "" }] }, { id: "3", kind: "button" as const, text: "Open", link: "https://a.in" }, { id: "4", kind: "line" as const }] };
  expect(emailParts(design)).toEqual({ subject: "Hi {{first_name}}", parts: [{ kind: "heading", text: "Dear {{name}}" }, { kind: "text", text: "Day: Monday" }, { kind: "button", label: "Open", url: "https://a.in" }] });
  expect(await sendMessage(msg({ design }))).toMatchObject({ sent: 1, tomorrow: 2 });
  expect(mockCalls[1]!.body).toMatchObject({ action: "send", to: "students", userIds: ["u1"] });
});

test("his own seats stand over the planner's, and a session missing from the free ones is full", () => {
  const p = (userId: string) => ({ userId, name: userId });
  const b = { v: 1 as const, roundId: "r", from: "2026-12-27", people: [], sessions: [{ date: "2026-12-29", batch: "morning" as const, seats: 4, people: [p("a")] }, { date: "2026-12-30", batch: "morning" as const, seats: 4, people: [p("a"), p("b")] }, { date: "2027-06-01", batch: "morning" as const, seats: 4, people: [] }] };
  expect(withSeats(b, { blocked: null, items: [{ date: "2026-12-29", batch: "morning", seats: 6 }] }, "2026-12-27").sessions.map((s) => s.seats)).toEqual([6, 2, 4]);
  expect(withSeats(b, { blocked: "Planned automatically", items: [] }, "2026-12-27")).toBe(b);
});

test("a seat is given once to the batch he looks at, and Undo sends the server's own way back", async () => {
  const back = [{ action: "add", userIds: ["u1"], date: "2026-12-28", batch: "evening", instead: { u1: "2026-12-29" } }];
  mockAnswers["POST /clinic/admin/opd/free-seats/give"] = { message: "Riya comes.", undo: back };
  mockAnswers["POST /clinic/admin/opd/free-seats/undo"] = {};
  const d = await liveOpd.give(["u1"], { date: "2026-12-29", half: "morning" }, { u1: "2026-12-28" });
  expect(sent("POST", "/clinic/admin/opd/free-seats/give")).toEqual([expect.objectContaining({ body: { cohortId: "b1", date: "2026-12-29", batch: "morning", userIds: ["u1"], instead: { u1: "2026-12-28" } } })]);
  await d.undo!();
  expect(sent("POST", "/clinic/admin/opd/free-seats/undo")[0]!.body).toEqual({ cohortId: "b1", undo: back });
});

test("somebody marked absent before and ticked now is absent no more", async () => {
  const row = (userId: string, markedAbsent: boolean) => ({ userId, name: userId, roll: null, status: markedAbsent ? "absent" : "expected", inAt: null, outAt: null, ...(markedAbsent ? { markedAbsent: true } : {}) });
  mockAnswers["GET /clinic/admin/sessions/s1/attendance"] = { session: { id: "s1", date: "2026-12-26", start: "11:00", end: "13:00", kind: "opd_morning", title: "OPD", status: "scheduled", cohortIds: ["b1"] }, counts: {}, rows: [row("a", true), row("b", false)] };
  mockAnswers["POST /clinic/admin/sessions/s1/attendance/bulk"] = { changed: 1, skipped: 0, undoId: "2026-12-27T04:00:00.000Z", live: mockAnswers["GET /clinic/admin/sessions/s1/attendance"] };
  await liveOpd.markDay("s1", ["b"], true);
  expect(sent("POST", "/clinic/admin/sessions/s1/attendance/bulk").map((c) => c.body)).toEqual([{ userIds: ["a"], action: "clear" }, { userIds: ["b"], action: "absent" }]);
});

test("what has no way back waits ten seconds on the phone, and Undo then sends nothing", async () => {
  jest.useFakeTimers();
  const run = jest.fn(async () => ({ told: "Stopped" }));
  act({ word: "Stopped asking", run, waits: true, changes: "schedule.ask" });
  expect(takeBack()).toBe(true);
  jest.advanceTimersByTime(11_000);
  await flush();
  expect(run).not.toHaveBeenCalled();
  // Done at once and told: the bar stays, without an Undo that would only fail.
  act({ word: "Off", run, changes: "schedule.ask" });
  await flush();
  expect(undoStore.get().list[0]!.noUndo).toBe(true);
  expect(takeBack()).toBe(false);
  jest.useRealTimers();
});

test("a photo goes as the bare picture, and a signature keeps its own name on the server", async () => {
  mockAnswers["PUT /people/u1/photo"] = { version: 1 };
  await liveStudents.setPhoto("u1", "data:image/jpeg;base64,AAAA");
  expect(mockCalls[0]!.body).toEqual({ image: "AAAA" });
  mockAnswers["PUT /admin/certificates/settings"] = {};
  await liveStudents.saveSigns([{ name: "Kavya", role: "COO", picture: "https://x/y.png", pictureId: "sig1" }, { name: "New", role: "", picture: null, pictureId: null }]);
  expect(sent("PUT", "/admin/certificates/settings")[0]!.body).toEqual({ signatories: [{ name: "Kavya", role: "COO", signatureFrom: "sig1" }, { name: "New", role: "", signatureFrom: null }] });
});

test("too many login links at once: the rest is named, nobody gets two", async () => {
  mockAnswers["POST /admin/students/a/login-link"] = { sent: true };
  mockAnswers["POST /admin/students/b/login-link"] = new ApiFailure("rate_limited", "Slow down", 429);
  mockAnswers["POST /admin/students/c/login-link"] = { sent: true };
  expect(await liveStudents.loginLinks(["a", "b", "c"])).toEqual({ sent: 1, left: ["b", "c"], url: null });
  expect(mockCalls).toHaveLength(2);
});

test("three sentences are shown only when they are switched on, and old cases are never late", () => {
  const items = [{ caseId: "c1", state: "written", date: "2026-12-20", dueAt: null, written: { answers: { surprised: "Her calm", differently: "", hard: "" }, at: "2026-12-21T10:00:00Z", late: true } }, { caseId: "c2", state: "old", date: "2026-11-01", dueAt: null, written: null }];
  const questions = [{ key: "surprised", text: "What surprised you?" }];
  expect(reflectionsOf({ ready: false, on: true, items, questions }).size).toBe(0);
  const m = reflectionsOf({ ready: true, on: true, items, questions });
  expect([...m.keys()]).toEqual(["c1"]);
  expect(m.get("c1")).toMatchObject({ state: "written", late: true, text: "What surprised you?\nHer calm" });
});

test("whose papers are accepted is asked for the reflection, never for papers", async () => {
  mockAnswers["POST /admin/nudge"] = { message: "Sent to 1 student." };
  mockAnswers["POST /admin/messages"] = { sent: 1 };
  const row = (userId: string, state: "missing" | "reflection") => ({ userId, state }) as Parameters<typeof liveOpd.remindPapers>[0][number];
  const d = await liveOpd.remindPapers([row("a", "missing"), row("b", "reflection")]);
  expect(sent("POST", "/admin/nudge")[0]!.body).toMatchObject({ kind: "pdf", userIds: ["a"] });
  expect(sent("POST", "/admin/messages")[0]!.body).toMatchObject({ userIds: ["b"], title: "Your reflection is missing" });
  expect(d.told).toBe("Sent to 1 student. 1 is reminded");
});

test("another batch is shown only after what waits for this one was sent to it", async () => {
  mockAnswers["POST /clinic/admin/opd/cases"] = {};
  const seen: (string | null)[] = [];
  act({ word: "1 case", waits: true, changes: "papers.accept", run: async () => (seen.push(cohortStore.get().id), { told: "ok" }) });
  chooseBatch("b2");
  await flush();
  expect(seen).toEqual(["b1"]);
  expect(cohortStore.get().id).toBe("b2");
});

test("a student in two batches is shown with the numbers of the one that runs", () => {
  const all = [{ id: "a", state: "soon" as const, starts: "2027-02-01" }, { id: "b", state: "running" as const, starts: "2026-09-01" }, { id: "c", state: "ended" as const, starts: null }];
  expect(runningFirst([{ id: "c" }, { id: "a" }, { id: "b" }], all).map((x) => x.id)).toEqual(["b", "a", "c"]);
});

test("a message to an OPD day goes to everybody of that day, also who comes earlier once", async () => {
  mockAnswers["GET /clinic/admin/opd/board"] = { rows: [{ userId: "a", next: { date: "2026-12-28", batch: "morning" } }, { userId: "b", next: { date: "2026-12-31", batch: "morning" } }] };
  mockAnswers["GET /clinic/admin/opd/round"] = { v: 1, ready: true, cohortId: "b1", round: { id: "r1", status: "published", startDate: "2026-12-01", endDate: "2027-02-01" }, people: [], history: [], answered: { count: 0, total: 0 } };
  mockAnswers["GET /clinic/admin/opd/round/r1/place"] = { v: 1, roundId: "r1", from: "2026-12-27", people: [], sessions: [{ date: "2026-12-28", batch: "morning", seats: 4, people: [{ userId: "a", name: "A" }] }, { date: "2026-12-31", batch: "morning", seats: 4, people: [{ userId: "a", name: "A" }, { userId: "b", name: "B" }] }] };
  const days = await opdGroups(["b1"]);
  expect(days.map((d) => [d.date, [...d.ids].sort()])).toEqual([["2026-12-28", ["a"]], ["2026-12-31", ["a", "b"]]]);
});

test("all coming ones of a weekly session change, the end of the series stays, and one notice goes out", async () => {
  const one = (id: string, date: string, o: object = {}) => ({ id, cohortIds: ["b1"], date, start: "11:00", end: "13:00", kind: "class", title: "Class", status: "scheduled", slotId: "w1", origin: "timetable", ...o });
  mockAnswers["GET /clinic/admin/timetable"] = { slots: [{ id: "w1", cohortIds: ["b1"], weekday: 1, start: "11:00", end: "13:00", kind: "class", title: "Class", compulsory: true, validFrom: "2026-11-02", validTo: "2027-02-01", active: true }] };
  mockAnswers["PUT /clinic/admin/timetable/w1"] = {};
  mockAnswers["GET /clinic/admin/sessions"] = { sessions: [one("s1", "2027-01-04"), one("s2", "2027-01-11"), one("s3", "2027-01-18", { status: "cancelled" }), one("x", "2027-01-11", { slotId: "w2" })], notes: [] };
  for (const id of ["s1", "s2"]) mockAnswers[`PATCH /clinic/admin/sessions/${id}`] = one(id, "2027-01-05");
  mockAnswers["POST /clinic/admin/timetable/apply"] = { created: 0, skipped: 0 };
  const was = { id: "s1", cohortIds: ["b1"], date: "2027-01-04", slotId: "w1" } as AdminSession;
  const slot = { cohortIds: ["b1"], weekday: "tue" as const, start: "12:00", end: "14:00", kind: "class" as const, title: "Class", place: null, link: null, compulsory: true };
  expect(await changeSeries(was, { date: "2027-01-05", slot, change: { date: "2027-01-05", start: "12:00", end: "14:00" }, tell: true })).toBe(2);
  expect(sent("PUT", "/clinic/admin/timetable/w1")[0]!.body).toMatchObject({ weekday: 2, start: "12:00", validFrom: "2026-11-02", validTo: "2027-02-01" });
  expect(mockCalls.filter((c) => c.method === "PATCH")).toEqual([
    { method: "PATCH", path: "/clinic/admin/sessions/s1", body: { start: "12:00", end: "14:00", date: "2027-01-05", notify: true } },
    { method: "PATCH", path: "/clinic/admin/sessions/s2", body: { start: "12:00", end: "14:00", date: "2027-01-12", notify: false } },
  ]);
});

it("lists what a student asked with its true state, and tells nothing of a private concern", async () => {
  mockAnswers["GET /admin/students/s1"] = {};
  mockAnswers["GET /admin/doubts"] = { items: [
    { id: "d1", title: "Is panic always anxiety?", kind: "doubt", status: "open", lastReplyBy: "faculty" },
    { id: "d2", title: "My partner is rude", kind: "complaint", status: "open", lastReplyBy: null },
  ] };
  expect((await liveStudents.learning("s1")).doubts).toEqual([
    { id: "d2", title: "Private concern", words: "Waits for an answer" },
    { id: "d1", title: "Is panic always anxiety?", words: "Answered" },
  ]);
});
