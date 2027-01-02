import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => null, createClient: async () => null }));

import { makeTestDb } from "@/lib/app-api/test-db";
import type { Db } from "@/lib/clinic/data";
import { doneRecords } from "./done";
import { aboutOf, isRecordKey, noticeRecords, readRecords } from "./record";

const id = (p: string, n = 1) => `${p}-0000-4000-8000-${String(n).padStart(12, "0")}`;
const [ME, OTHER, LOOKS] = [1, 2, 3].map((n) => id("aaaaaaaa", n)) as [string, string, string];
const [RIYA, KABIR] = [1, 2].map((n) => id("11111111", n)) as [string, string];
const BATCH = id("c0c0c0c0");
const SESSION = id("5e5e5e5e");
const NOW = Date.parse("2027-01-02T06:30:00Z");
const min = (n: number) => new Date(NOW - n * 60_000).toISOString();
const me = { id: ME, role: "admin" };
type Row = Record<string, unknown>;

const leave = (n: number, x: Row) => ({ id: id("1eaf0000", n), user_id: RIYA, cohort_id: BATCH, kind: "leave", session_ids: [SESSION], leave_at: null, reason: "Fever.", status: "pending", decided_by: null, decided_at: null, decision_note: null, created_at: min(60), ...x });
const notice = (n: number, x: Row, link: string) => ({ id: id("bbbbbbbb", n), user_id: ME, title: "3 requests waiting", body_html: `<p>x</p><p><a href="${link}">Open</a></p>`, sent_by: null, created_at: min(60), read_at: null, ...x });
const paper = (n: number, x: Row) => ({ id: id("eeeeeeee", n), case_id: id("cccccccc", n), cohort_id: BATCH, user_id: RIYA, kind: "case", status: "submitted", original_name: `case ${n}.pdf`, uploaded_at: min(50), reviewer_id: null, reviewed_at: null, review_note: null, updated_at: min(50), ...x });
const REQ = `/admin/clinic/requests?cohort=${BATCH}`;

let db: ReturnType<typeof makeTestDb>;
const put = (t: string, rows: Row[]) => void (db.tables[t] = rows);
const read = (key: string, who = me) => readRecords(db as unknown as Db, who, [key], NOW).then((r) => r[0]);
const about = async (n: Row) => {
  put("notifications", [n]);
  return (await noticeRecords(db as unknown as Db, me, [n as never], NOW)).get(String(n.id));
};
beforeEach(() => {
  db = makeTestDb({
    profiles: [{ id: ME, name: "Kavya" }, { id: OTHER, name: "Meera" }, { id: RIYA, name: "Riya Shah", roll_number: "V1" }, { id: KABIR, name: "Kabir Mehta", roll_number: "V2" }],
    clinic_sessions: [{ id: SESSION, title: "Evening OPD", kind: "opd_evening", date: "2027-01-05", start_time: "17:00:00" }],
    clinic_case_records: [1, 2].map((n) => ({ id: id("cccccccc", n), assignment_id: id("a5a5a5a5"), source: "opd", slot: n, case_date: "2026-12-30" })),
    clinic_leave_requests: [], clinic_opd_away_ranges: [], clinic_day_requests: [], clinic_online_requests: [], clinic_case_papers: [], call_bookings: [], course_requests: [], doubts: [], doubt_replies: [], notifications: [], app_deletion_requests: [], submissions: [], answer_reviews: [],
  }, ["clinic_session_leaves"]);
});

describe("one record, as it stands now", () => {
  it("an old notice that names no call and has none near it: nothing is claimed about it", async () => {
    expect(await about(notice(7, { title: "Call with Kabir soon" }, "/admin/calls"))).toBeUndefined();
  });
  it("a handled leave says who, what, when, who decided, and the note", async () => {
    put("clinic_leave_requests", [leave(1, { status: "rejected", decided_by: ME, decided_at: min(5), decision_note: "You need this day." }), leave(2, { status: "approved", decided_by: OTHER, decided_at: min(4) })]);
    expect(await read(`leave:${id("1eaf0000", 1)}`)).toMatchObject({ title: "Riya Shah asked for OPD leave", what: "Evening OPD, Tue, 5 Jan, 5 pm", words: "Fever.", state: "no", word: "Declined", line: "You declined this.", at: min(5), note: "You need this day.", change: { body: { door: "request", source: "leave", decision: "take_back" }, tells: true } });
    expect(await read(`leave:${id("1eaf0000", 2)}`)).toMatchObject({ state: "yes", word: "Accepted", line: "Meera accepted this." });
  });
  it("change is offered only where it is possible: not to one who only looks, not after the day", async () => {
    put("clinic_leave_requests", [leave(1, { status: "approved", decided_by: ME, decided_at: min(5) })]);
    const key = `leave:${id("1eaf0000")}`;
    expect((await read(key, { id: LOOKS, role: "view_admin" }))!.change).toBeNull();
    db.tables.clinic_sessions![0]!.date = "2027-01-01";
    expect((await read(key))!.change).toBeNull();
  });
  it("taken back by the student, sent again, deleted: each says so or is not there", async () => {
    put("clinic_leave_requests", [leave(1, { status: "cancelled" })]);
    put("clinic_case_papers", [paper(1, { status: "superseded" })]);
    expect(await read(`leave:${id("1eaf0000")}`)).toMatchObject({ state: "gone", word: "Taken back", line: "Riya Shah took this back.", change: null });
    expect(await read(`paper:${id("eeeeeeee")}`)).toMatchObject({ state: "gone", line: "Riya Shah sent a newer one after this." });
    expect(await read(`leave:${id("1eaf0000", 9)}`)).toBeUndefined();
  });
  it("the PDFs of one day are one thing, with the key of its card, and stay readable after the answer", async () => {
    put("clinic_case_papers", [paper(1, { status: "changes_requested", reviewer_id: ME, reviewed_at: min(3), review_note: "A page is blurry." }), paper(2, { status: "changes_requested", reviewer_id: ME, reviewed_at: min(3) })]);
    const r = await readRecords(db as unknown as Db, me, [`paper:${id("eeeeeeee", 1)}`, `paper:${id("eeeeeeee", 2)}`], NOW);
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ key: `paper:${id("eeeeeeee", 1)}`, title: "Riya Shah sent 2 case papers", word: "Sent back", line: "You sent this back.", note: "A page is blurry." });
    expect(r[0]!.files.map((f) => f.caseNo)).toEqual([1, 2]);
  });
  it("calls, letters and a private concern", async () => {
    put("call_bookings", [{ id: id("ca000000"), user_id: KABIR, starts_at: min(30), ends_at: min(15), topic: "opd", reason: "x", status: "missed", created_at: min(900), updated_at: min(10), cancel_reason: null }]);
    put("course_requests", [{ id: id("ce000000"), user_id: KABIR, kind: "letter", status: "ready", step: null, purpose: "MSc", addressed_to: null, needed_by: null, about: null, decided_by: ME, decided_at: min(9), created_at: min(99), decision_note: null }]);
    put("doubts", [{ id: id("d0000000"), user_id: RIYA, kind: "complaint", title: "SECRET", status: "open", created_at: min(50) }]);
    put("doubt_replies", [{ id: "r", doubt_id: id("d0000000"), user_id: OTHER, created_at: min(8) }]);
    expect(await read(`call:${id("ca000000")}`)).toMatchObject({ word: "No answer", line: "Nobody picked up.", change: { body: { action: "undo" } } });
    expect(await read(`course:${id("ce000000")}`)).toMatchObject({ title: "Kabir Mehta asked for a letter", word: "Ready", line: "You accepted this." });
    const c = await read(`concern:${id("d0000000")}`);
    expect(c).toMatchObject({ kind: "concern", who: null, title: "A private concern", word: "Answered", line: "Meera answered this." });
    expect(JSON.stringify(c)).not.toMatch(/SECRET|Riya/);
  });
  it("knows its own keys", () => {
    expect([`deletion:${RIYA}`, `leave:${RIYA}`, `leaving:${SESSION}:${RIYA}`].every(isRecordKey)).toBe(true);
    expect(["leave:x", `leaving:${SESSION}`, `leave:${RIYA}:${RIYA}`, `toString:${RIYA}`].some(isRecordKey)).toBe(false);
  });
});

describe("what a notice is about", () => {
  it("a request notice finds its request again after it was accepted", async () => {
    put("clinic_leave_requests", [leave(1, { status: "approved", decided_by: ME, decided_at: min(20) }), leave(2, { user_id: KABIR, created_at: min(300), status: "approved", decided_by: ME, decided_at: min(200) }), leave(3, { user_id: KABIR, created_at: min(2) })]);
    const got = await about(notice(1, { read_at: min(30) }, REQ));
    // Not the one decided before it rang, and not the one asked after it was opened.
    expect(aboutOf(got!)).toEqual({ title: "Riya Shah asked for OPD leave", sub: "Evening OPD, Tue, 5 Jan, 5 pm", items: [{ key: `leave:${id("1eaf0000", 1)}`, kind: "leave", state: "yes", word: "Accepted" }] });
  });
  it("several in one notice: who, and how many still wait", async () => {
    put("clinic_leave_requests", [leave(1, { status: "approved", decided_by: ME, decided_at: min(20) }), leave(2, { user_id: KABIR, created_at: min(300) })]);
    expect(aboutOf((await about(notice(1, {}, REQ)))!)).toMatchObject({ title: "Riya and Kabir asked for 2 things", sub: "1 of 2 still waits", items: [{ word: "Accepted" }, { word: "Waiting" }] });
  });
  it("a call, a letter and a deletion are found by their moment, a doubt by its address", async () => {
    put("call_bookings", [1, 2].map((n) => ({ id: id("ca000000", n), user_id: KABIR, starts_at: min(-60), ends_at: min(-75), topic: "opd", reason: "x", status: "booked", created_at: min(60 * n), updated_at: min(60 * n) })));
    put("app_deletion_requests", [{ id: id("de000000"), user_id: RIYA, status: "declined", reason: null, created_at: min(60), handled_by: ME, handled_at: min(1) }]);
    put("doubts", [{ id: id("d0000000"), user_id: RIYA, kind: "doubt", title: "Affect", status: "solved", created_at: min(50) }]);
    expect((await about(notice(1, { title: "Kabir booked a call" }, "/admin/calls")))!.map((r) => r.key)).toEqual([`call:${id("ca000000", 1)}`]);
    expect((await about(notice(1, { title: "Account deletion request", sent_by: RIYA, body_html: null }, "")))![0]).toMatchObject({ word: "Account kept", line: "You kept the account." });
    expect((await about(notice(1, { title: "New doubt" }, `/doubts/${id("d0000000")}`)))![0]).toMatchObject({ word: "Solved" });
  });
  it("deleted: an empty list, never nothing; another kind of notice is left alone", async () => {
    expect(await about(notice(1, {}, `/doubts/${id("d0000000", 7)}`))).toEqual([]);
    expect(await about(notice(1, {}, "/courses"))).toBeUndefined();
  });
});

it("Done: what any admin decided, newest first, with the name; what was taken back is not in it", async () => {
  put("clinic_leave_requests", [leave(1, { status: "approved", decided_by: OTHER, decided_at: min(3000) }), leave(2, { status: "pending" })]);
  put("clinic_case_papers", [paper(1, { status: "approved", reviewer_id: ME, reviewed_at: min(10) })]);
  const r = await doneRecords(db as unknown as Db, me, () => true, NOW);
  expect(r.map((x) => [x.word, x.line])).toEqual([["Accepted", "You accepted this."], ["Accepted", "Meera accepted this."]]);
});
