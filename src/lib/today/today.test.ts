import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ db: null as unknown as { from: (t: string) => unknown }, told: [] as { userIds: string[]; title: string }[] }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn, revalidatePath: () => undefined, revalidateTag: () => undefined, updateTag: () => undefined }));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ getAll: () => [], get: () => undefined, set: () => undefined }) }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db, createClient: async () => h.db }));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null, sandboxRecipients: async (x: string[]) => x, adminInTestMode: async () => false }));

import type { TodayCard, TodayDecideBody, TodayKind } from "@/lib/app-api/contract-today";
import { makeTestDb } from "@/lib/app-api/test-db";
import type { Profile } from "@/lib/auth/session";
import type { Db } from "@/lib/clinic/data";
import type { HeldNotice } from "@/lib/notify/capture";
import { sendHeld } from "@/lib/notify/hold";
import { decideToday, todayDecideSchema, undoToday } from "./decide";
import { putOff } from "./later";
import { loadToday } from "./load";

const id = (p: string, n = 1) => `${p}-0000-4000-8000-${String(n).padStart(12, "0")}`;
const [ONE, TWO, OLD] = [id("c0c0c0c0", 1), id("c0c0c0c0", 2), id("c0c0c0c0", 3)] as [string, string, string];
const [RIYA, KABIR, SANA, DEV, MEERA] = [1, 2, 3, 4, 5].map((n) => id("11111111", n)) as [string, string, string, string, string];
const KAVYA = id("aaaaaaaa", 1);
const LOOKS = id("aaaaaaaa", 2);
const [CLASS, OPD, TOMORROW, PAST] = [1, 2, 3, 4].map((n) => id("5e5e5e5e", n)) as [string, string, string, string];
const [LEAVE, ONLINE, CHANGE, PAPER, CASE1, DAY] = [id("1eaf0000"), id("01000000"), id("0c000000"), id("eeeeeeee"), id("cccccccc"), id("a5a5a5a5")] as [string, string, string, string, string, string];
/** Wednesday 30 December 2026, 11:20 am in India. */
const NOW = Date.parse("2026-12-30T05:50:00Z");
const ago = (hours: number) => new Date(NOW - hours * 3_600_000).toISOString();
type Row = Record<string, unknown>;

const who = (userId: string, role = "admin") => ({ id: userId, role, email: "k@example.com", status: "active" }) as unknown as Profile;
const session = (sid: string, date: string, start: string, end: string, kind: string, x: Row = {}) => ({ id: sid, cohort_ids: [ONE], slot_id: null, date, start_time: start, end_time: end, kind, title: kind === "class" ? "Case discussion" : "Evening OPD", place: "Room 2", online_link: null, compulsory: true, status: "scheduled", origin: "one_off", note: null, moved_from: null, tracking_started_at: null, tracking_stopped_at: null, ...x });

function world(over: Record<string, Row[]> = {}, missing: string[] = []) {
  const people: [string, string][] = [[RIYA, "Riya Shah"], [KABIR, "Kabir Mehta"], [SANA, "Sana Iyer"], [DEV, "Dev Patel"], [MEERA, "Meera Nair"]];
  const db = makeTestDb(
    {
      cohorts: [
        { id: ONE, name: "Batch 1", status: "active", created_at: "2026-10-01T00:00:00Z" },
        { id: TWO, name: "Batch 2", status: "active", created_at: "2026-09-01T00:00:00Z" },
        { id: OLD, name: "Batch 0", status: "ended", completed_at: "2026-08-01T00:00:00Z", created_at: "2026-01-01T00:00:00Z" },
      ],
      profiles: [...people.map(([uid, name], i) => ({ id: uid, name, roll_number: `V${i}`, role: "student", email: `s${i}@example.com`, status: "active" })), { id: KAVYA, name: "Kavya", role: "admin", email: "k@example.com", status: "active" }, { id: LOOKS, name: "Looks", role: "view_admin", email: "l@example.com", status: "active" }],
      cohort_members: [[ONE, RIYA], [ONE, KABIR], [ONE, SANA], [TWO, DEV], [OLD, MEERA]].map(([cohort_id, user_id]) => ({ cohort_id, user_id, added_at: "2026-10-02T00:00:00Z" })),
      feature_flags: [],
      staff_permissions: [],
      clinic_opd_settings: [{ cohort_id: ONE, seats: {}, cases_per_visit: 2, start_date: null, end_date: null, late_minutes: 10, holidays: [], freeze_days: 7 }],
      clinic_sessions: [session(CLASS, "2026-12-30", "11:00:00", "13:00:00", "class"), session(OPD, "2026-12-30", "17:00:00", "20:00:00", "opd_evening"), session(TOMORROW, "2026-12-31", "11:00:00", "13:00:00", "class"), session(PAST, "2026-12-23", "17:00:00", "20:00:00", "opd_evening")],
      clinic_opd_assignments: [
        { id: DAY, cohort_id: ONE, user_id: RIYA, date: "2026-12-23", batch: "evening", state: "published", source: "new", published_at: null },
        { id: id("a5a5a5a5", 2), cohort_id: ONE, user_id: KABIR, date: "2026-12-30", batch: "evening", state: "published", source: "new", published_at: null },
        { id: id("a5a5a5a5", 3), cohort_id: ONE, user_id: SANA, date: "2027-01-05", batch: "evening", state: "published", source: "new", published_at: null },
      ],
      clinic_case_quotas: [{ user_id: RIYA, cohort_id: ONE, base: 8 }],
      clinic_case_records: [{ id: CASE1, cohort_id: ONE, user_id: RIYA, source: "opd", assignment_id: DAY, log_id: null, slot: 1, case_date: "2026-12-23", completion: "completed", void_reason: null, paper_due_on: null }],
      clinic_case_papers: [{ id: PAPER, case_id: CASE1, cohort_id: ONE, user_id: RIYA, kind: "case", version: 1, status: "submitted", original_name: "case 1.pdf", bytes: 100, late: false, uploaded_at: ago(20), reviewer_id: null, reviewed_at: null, review_note: null }],
      clinic_case_logs: [],
      clinic_attendance: [{ id: "at1", session_id: CLASS, user_id: SANA, in_at: ago(0.2), out_at: null, in_method: "scan", out_method: null, note: null, marked_by: null }],
      clinic_leave_allowances: [{ user_id: KABIR, cohort_id: ONE, allowance: 3 }],
      clinic_leave_requests: [{ id: LEAVE, user_id: KABIR, cohort_id: ONE, kind: "leave", session_ids: [OPD], leave_at: null, reason: "Fever since last night.", status: "pending", over_limit: false, decided_by: null, decided_at: null, decision_note: null, created_at: ago(2) }],
      clinic_online_requests: [{ id: ONLINE, user_id: SANA, cohort_id: ONE, session_id: TOMORROW, reason: "Bus strike.", status: "pending", decided_by: null, decided_at: null, decision_note: null, batch_id: null, created_at: ago(3), updated_at: ago(3) }],
      clinic_online_marks: [],
      clinic_online_batches: [],
      clinic_day_requests: [{ id: CHANGE, cohort_id: ONE, user_id: SANA, weekday: null, kind: "date", from_date: "2027-01-05", to_batch: null, reason: "College exam.", status: "pending", decided_by: null, decided_at: null, decision_note: null, created_at: ago(5) }],
      clinic_opd_pairs: [{ cohort_id: ONE, user_id: KABIR, pair_id: "p" }, { cohort_id: ONE, user_id: RIYA, pair_id: "p" }],
      clinic_opd_events: [],
      clinic_travel: [{ cohort_id: ONE, user_id: KABIR, day: "2026-12-30", filled: false, partner_text: null, return_on: null, return_time: null, guests: null, note: null, held_reason: "Train is late", held_time: "17:40:00", held_note: null, held_at: ago(1) }],
      doubts: [{ id: id("d0000000"), user_id: SANA, title: "SECRET TITLE", body: "SECRET WORDS", kind: "complaint", status: "open", cohort_id: ONE, created_at: ago(9) }, { id: id("d0000000", 2), user_id: DEV, title: "Rude", body: "Words", kind: "doubt", status: "open", cohort_id: TWO, created_at: ago(9) }],
      doubt_replies: [],
      wall_reports: [{ id: id("f0000000"), post_id: null, reply_id: null, doubt_id: id("d0000000", 2), doubt_reply_id: null, reported_user_id: null, about: null, reason: "Rude to me.", status: "open", created_at: ago(4) }],
      call_settings: [], call_hours: [], call_days_off: [], call_notes: [],
      call_bookings: [
        { id: id("ca000000"), user_id: RIYA, starts_at: ago(1), ends_at: ago(0.75), topic: "opd", reason: "I may have to stop.", phone: "9000000000", status: "booked", updated_at: ago(30) },
        { id: id("ca000000", 2), user_id: DEV, starts_at: new Date(NOW + 20 * 60_000).toISOString(), ends_at: new Date(NOW + 35 * 60_000).toISOString(), topic: "study", reason: "Plan", phone: "9000000001", status: "booked", updated_at: ago(30) },
        { id: id("ca000000", 3), user_id: DEV, starts_at: new Date(NOW + 40 * 60_000).toISOString(), ends_at: new Date(NOW + 55 * 60_000).toISOString(), topic: "study", reason: "Later", phone: "9000000001", status: "booked", updated_at: ago(30) },
      ],
      course_requests: [
        { id: id("ce000000"), user_id: KABIR, kind: "letter", status: "waiting", step: null, purpose: "MSc application", addressed_to: "A college", needed_by: "2027-01-05", about: "I study.", delivery: null, credential_id: null, decision_note: null, ready_until: null, created_at: ago(6), updated_at: ago(6) },
        { id: id("ce000000", 2), user_id: MEERA, kind: "letter", status: "waiting", step: null, purpose: "Job", addressed_to: "B", needed_by: null, about: "x", delivery: null, credential_id: null, decision_note: null, ready_until: null, created_at: ago(6), updated_at: ago(6) },
      ],
      course_request_letters: [], course_request_addresses: [],
      courses: [{ id: id("0c0c0c0c"), title: "Psychopathology" }],
      lessons: [{ id: id("1e550000"), title: "Lecture 12", course_id: id("0c0c0c0c") }],
      assignments: [{ id: id("a5500000"), lesson_id: id("1e550000"), title: "Mental state examination", prompt_text: null, submission_type: "text" }],
      submissions: [{ id: id("50b00000"), assignment_id: id("a5500000"), user_id: DEV, text_content: "My answer", audio_storage_path: null, status: "pending_review", note: null, submitted_at: ago(8), is_late: true, score: null, feedback: null }],
      submission_files: [],
      answer_reviews: [{ id: id("a2500000"), user_id: SANA, kind: "short", item: "q1", n: 1, question: "What is thought disorder?", points: ["A", "B"], marks: [1, 1], body: "It is...", photos: ["x"], own_ticks: [0], status: "sent", ticks: null, comment: null, sent_at: ago(7), marked_at: null }],
      email_sends: [{ id: id("e0000000"), recipient: "s0@example.com", name: "Riya Shah", subject: "Your OPD", template_id: "notification", status: "failed", error_reason: "mailbox full", created_at: ago(10), body_text: "x", dismissed_at: null }],
      app_deletion_requests: [{ id: id("de000000"), user_id: DEV, email: "s3@example.com", reason: "I finished.", status: "open", created_at: ago(96), handled_at: null, handled_by: null }],
      credentials: [{ id: "cert", user_id: DEV, type: "certificate", status: "issued" }],
      crm_contacts: [],
      admin_today_later: [], notice_holds: [], notifications: [],
      ...over,
    },
    ["clinic_opd_rounds", ...missing],
    { clinic_attendance: [["session_id", "user_id"]], clinic_opd_events: [["id"]] },
  );
  const broken = new Set<string>();
  const stuck = new Set<string>();
  const answer = (value: () => Promise<unknown>) => {
    const q: object = new Proxy({}, { get: (_t, p) => (p === "then" ? (ok: never, bad: never) => value().then(ok, bad) : () => q) });
    return q;
  };
  const from = (t: string) => (stuck.has(t) ? answer(() => new Promise(() => undefined)) : broken.has(t) ? answer(async () => ({ data: null, error: { code: "57014", message: "canceling statement" } })) : db.from(t));
  h.db = { from };
  const load = (o: { me?: Profile; cohort?: string; now?: number; partMs?: number } = {}) => loadToday(o.me ?? who(KAVYA), o.cohort ?? null, o.now ?? NOW, { db: h.db as unknown as Db, partMs: o.partMs });
  const t = () => db.tables as Record<string, Row[]>;
  return { db: h.db as unknown as Db, t, broken, stuck, load };
}
const kinds = (l: TodayCard[]) => l.map((c) => c.kind);
const of = <K extends TodayKind>(l: TodayCard[], k: K) => l.find((c) => c.kind === k) as Extract<TodayCard, { kind: K }>;

beforeEach(() => void vi.spyOn(console, "error").mockImplementation(() => undefined));

describe("one answer", () => {
  it("has every kind in the plan's order, and nothing is missing", async () => {
    const r = await world().load();
    expect(r.missing).toEqual([]);
    // The deletion request waits four days: lifted to place 7, before today's papers.
    expect(kinds(r.cards)).toEqual(["sessionStart", "concern", "leave", "call", "callAfter", "online", "deletion", "paper", "dayChange", "doubtReport", "letter", "task", "written", "emails"]);
    expect(r.counts).toMatchObject({ waiting: 14, byKind: { paper: 1, leave: 1 }, laterToday: 0, laterTomorrow: 0, enquiries: 0 });
    expect(r.counts.dueToday).toEqual({ count: 2, first: "2026-12-30T06:10:00.000Z", last: "2026-12-30T11:30:00.000Z" });
    expect(r.batches.map((b) => b.name)).toEqual(["Batch 1", "Batch 2"]);
    expect(r.notYet).toEqual(["freeSeat", "opdDay", "leftEarly"]);
  });

  it("each card carries what the decision needs", async () => {
    const { cards } = await world().load();
    expect(of(cards, "leave")).toMatchObject({ who: { name: "Kabir Mehta" }, batch: { name: "Batch 1" }, by: "2026-12-30T11:30:00.000Z", about: { opd: true, reason: "Fever since last night.", leaves: { uses: 1, used: 0, allowance: 3, over: false }, partners: [] } });
    expect(of(cards, "leave").actions.map((a) => [a.key, a.undo, a.asks])).toEqual([["approve", "hold", undefined], ["decline", "hold", ["note"]]]);
    const paper = of(cards, "paper");
    expect(paper).toMatchObject({ swipe: false, readFirst: [{ path: `/clinic/admin/opd/papers/${PAPER}/file`, name: "case 1.pdf" }], about: { source: "visit", date: "2026-12-23", cases: 1, progress: { done: 0, total: 8 } } });
    expect(paper.actions[0]).toMatchObject({ key: "accept", main: true, body: { door: "paper", paperId: PAPER, decision: "accept", cases: 1 } });
    expect(of(cards, "online")).toMatchObject({ by: "2026-12-31T05:30:00.000Z", about: { date: "2026-12-31", start: "11:00" } });
    expect(of(cards, "online").later.map((x) => x.choice)).toEqual(["hour", "evening"]);
    expect(of(cards, "dayChange")).toMatchObject({ about: { from: { date: "2027-01-05", batch: "evening" }, free: [] } });
    expect(of(cards, "doubtReport").actions.map((a) => a.key)).toEqual(["hide", "read", "leaveIt"]);
    expect(of(cards, "written")).toMatchObject({ who: { name: "Sana Iyer" }, about: { points: ["A", "B"], answer: "It is...", photos: 1 } });
    expect(of(cards, "task")).toMatchObject({ who: { name: "Dev Patel" }, about: { task: "Mental state examination", lecture: "Lecture 12", late: true, text: "My answer", sameLecture: 1 } });
    expect(of(cards, "deletion")).toMatchObject({ swipe: false, about: { certificates: 1, reason: "I finished." } });
    expect(of(cards, "deletion").actions.every((a) => a.undo === "none")).toBe(true);
    // Every body that goes to the door is one the door takes, once what it asks for is filled in.
    for (const a of cards.flatMap((c) => c.actions).filter((x) => x.path === "/admin/today/decide")) {
      const body = { ...a.body, ...(a.asks?.includes("note") ? { note: "Words" } : {}), ...(a.asks?.includes("day") ? { day: { date: "2027-01-06", batch: "evening" } } : {}) };
      expect(todayDecideSchema.safeParse(body).success, JSON.stringify(body)).toBe(true);
    }
  });

  it("a private concern shows no name and no words", async () => {
    const r = await world().load();
    const c = of(r.cards, "concern");
    expect(c).toMatchObject({ who: null, swipe: false });
    expect(JSON.stringify(c)).not.toMatch(/SECRET|Sana/);
  });

  it("ended batches are not in it, and what is left out is counted", async () => {
    const r = await world().load();
    expect(JSON.stringify(r.cards)).not.toContain(MEERA);
    expect(r.endedHidden).toEqual({ letter: 1 });
    await expect(world().load({ cohort: OLD })).rejects.toMatchObject({ code: "not_found" });
  });

  it("the batch filter keeps that batch only", async () => {
    const r = await world().load({ cohort: TWO });
    expect(kinds(r.cards)).toEqual(["call", "deletion", "doubtReport", "task"]);
    expect(r.live).toEqual([]);
    expect(kinds((await world().load({ cohort: ONE })).cards)).not.toContain("task");
  });

  it("an admin who only looks sees it and can do nothing", async () => {
    const r = await world().load({ me: who(LOOKS, "view_admin") });
    expect(r.canWrite).toBe(false);
    expect(r.closed).toEqual(["paper"]);
    expect(r.missing).toEqual([]);
    expect(kinds(r.cards)).toContain("leave");
    expect(r.cards.flatMap((c) => c.actions).filter((a) => a.method !== "GET")).toEqual([]);
    expect(r.cards.every((c) => !c.swipe && !c.later.length)).toBe(true);
    const papers = await world({ staff_permissions: [{ user_id: LOOKS, permission: "opd.papers.review", cohort_id: null }] }).load({ me: who(LOOKS, "view_admin") });
    expect(of(papers.cards, "paper").actions.length).toBe(3);
  });
});

describe("a part that fails", () => {
  it("is named, and the others still come", async () => {
    for (const [table, part] of [["call_bookings", "call"], ["answer_reviews", "written"], ["submissions", "task"], ["wall_reports", "doubtReport"], ["email_sends", "emails"], ["app_deletion_requests", "deletion"], ["course_requests", "letter"], ["doubts", "concern"], ["admin_today_later", "later"]] as const) {
      const w = world();
      w.broken.add(table);
      const r = await w.load();
      expect(r.missing.map((m) => m.part), table).toContain(part);
      expect(kinds(r.cards), table).toContain("leave");
    }
  });
  it("the clinic of one batch down: its kinds are named with the batch, the rest stands", async () => {
    const w = world();
    w.broken.add("clinic_leave_requests");
    const r = await w.load();
    expect(r.missing).toContainEqual({ part: "leave", batch: { id: ONE, name: "Batch 1" }, slow: false });
    expect(r.missing).toContainEqual({ part: "live", batch: { id: ONE, name: "Batch 1" }, slow: false });
    expect(kinds(r.cards)).toEqual(expect.arrayContaining(["concern", "task", "letter"]));
  });
  it("a slow one is given up and named slow", async () => {
    const w = world();
    w.stuck.add("answer_reviews");
    const r = await w.load({ partMs: 150 });
    expect(r.missing).toContainEqual({ part: "written", batch: null, slow: true });
    expect(kinds(r.cards)).toContain("paper");
  });
  it("before the database step everything works, only Later is off", async () => {
    const w = world({}, ["admin_today_later", "notice_holds"]);
    const r = await w.load();
    expect(r).toMatchObject({ laterReady: false, missing: [] });
    expect(r.cards).toHaveLength(14);
    await expect(putOff(w.db, KAVYA, { key: `leave:${LEAVE}`, choice: "hour" }, NOW)).rejects.toMatchObject({ code: "unavailable" });
    // Tables of older steps that are not there are no fault either.
    expect((await world({}, ["call_bookings", "call_settings", "answer_reviews", "course_requests", "app_deletion_requests"]).load()).missing).toEqual([]);
  });
});

describe("Later", () => {
  const key = `paper:${PAPER}`;
  it("goes away, comes back first in its place, and can be taken back", async () => {
    const w = world();
    expect(await putOff(w.db, KAVYA, { key, choice: "evening" }, NOW)).toEqual({ key, until: "2026-12-30T12:30:00.000Z" });
    const r = await w.load();
    expect(kinds(r.cards)).not.toContain("paper");
    expect(r.later).toMatchObject([{ key, until: "2026-12-30T12:30:00.000Z" }]);
    expect(r.counts).toMatchObject({ waiting: 13, laterToday: 1, laterTomorrow: 0 });
    // Another admin still sees it.
    expect(kinds((await w.load({ me: who(id("aaaaaaaa", 9)) })).cards)).toContain("paper");
    expect(of((await w.load({ now: Date.parse("2026-12-30T12:31:00Z") })).cards, "paper").back).toBe(true);
    await putOff(w.db, KAVYA, { key, choice: null }, NOW);
    expect(of((await w.load()).cards, "paper").back).toBeUndefined();
  });
  it("finished elsewhere: it never comes back", async () => {
    const w = world();
    await putOff(w.db, KAVYA, { key, choice: "tomorrow" }, NOW);
    w.t().clinic_case_papers![0]!.status = "changes_requested";
    const r = await w.load();
    expect([r.later, kinds(r.cards).includes("paper")]).toEqual([[], false]);
    expect(kinds((await w.load({ now: NOW + 26 * 3_600_000 })).cards)).not.toContain("paper");
  });
  it("never past the OPD it is about, whatever was chosen", async () => {
    const w = world();
    await putOff(w.db, KAVYA, { key: `leave:${LEAVE}`, choice: "tomorrow" }, NOW);
    expect((await w.load()).later).toMatchObject([{ kind: "leave", until: "2026-12-30T11:30:00.000Z" }]);
    expect(of((await w.load({ now: Date.parse("2026-12-30T11:31:00Z") })).cards, "leave").back).toBe(true);
  });
});

describe("today's OPD and sessions", () => {
  it("running first, then next, with the people counts of the session page and who is held up", async () => {
    const { live } = await world().load();
    expect(live.map((l) => [l.type, l.state, l.date])).toEqual([["session", "now", "2026-12-30"], ["opd", "next", "2026-12-30"], ["session", "next", "2026-12-31"]]);
    expect(live[0]).toMatchObject({ counts: { expected: 3, in: 1, missing: 2 }, tracking: { startedAt: null }, papers: null });
    expect(live[0]!.people.find((p) => p.userId === SANA)).toMatchObject({ state: "in", inAt: ago(0.2) });
    expect(live[1]).toMatchObject({ tracking: null, counts: { expected: 1 }, heldUp: [{ name: "Kabir Mehta", reachesAt: "17:40", reason: "Train is late" }] });
  });
  it("started: no card for it any more", async () => {
    const w = world();
    w.t().clinic_sessions![0]!.tracking_started_at = ago(0.3);
    expect(kinds((await w.load()).cards)).not.toContain("sessionStart");
  });
});

describe("a yes, and ten seconds", () => {
  const sent: string[] = [];
  const send = async (n: HeldNotice) => void sent.push(n.input.title);
  const deps = { send, schedule: () => undefined };
  beforeEach(() => void sent.splice(0));
  const yes = (w: ReturnType<typeof world>, b: TodayDecideBody, me = who(KAVYA)) => decideToday(w.db, me, b, NOW, deps);

  it("papers: accepted at once, the student told after ten seconds, done today", async () => {
    const w = world();
    await putOff(w.db, KAVYA, { key: `paper:${PAPER}`, choice: "hour" }, NOW);
    const r = await yes(w, { door: "paper", paperId: PAPER, decision: "accept", cases: 1 });
    expect(r).toMatchObject({ key: `paper:${PAPER}`, undo: { seconds: 10 } });
    expect(w.t().clinic_case_papers![0]!.status).toBe("approved");
    expect([sent, w.t().notifications, w.t().admin_today_later]).toEqual([[], [], []]);
    const today = await w.load();
    expect(today.done).toMatchObject({ count: 1, items: [{ kind: "paper", yes: true, who: { name: "Riya Shah" }, takeBack: { tells: true } }] });
    await sendHeld(w.db, r.undo!.id, send);
    expect(sent).toEqual(["Your OPD cases are accepted"]);
    await expect(undoToday(w.db, who(KAVYA), r.undo!.id, NOW, send)).rejects.toMatchObject({ code: "conflict", details: { told: true } });
  });

  it("Undo puts everything back and nobody hears of it", async () => {
    const w = world();
    const r = await yes(w, { door: "paper", paperId: PAPER, decision: "accept", cases: 1 });
    expect(await undoToday(w.db, who(KAVYA), r.undo!.id, NOW, send)).toMatchObject({ key: `paper:${PAPER}` });
    expect(w.t().clinic_case_papers![0]!.status).toBe("submitted");
    expect(w.t().clinic_case_logs).toEqual([]);
    expect([sent, w.t().notifications]).toEqual([[], []]);
    const today = await w.load();
    expect([kinds(today.cards).includes("paper"), today.done.count]).toEqual([true, 0]);
  });

  it("leave, online and a letter go the same way", async () => {
    const w = world();
    for (const b of [{ door: "request", source: "leave", id: LEAVE, decision: "approve" }, { door: "request", source: "online", id: ONLINE, decision: "decline", note: "Please come." }, { door: "course", id: id("ce000000"), decision: "approve" }] as TodayDecideBody[]) {
      const r = await yes(w, b);
      expect(r.undo, r.key).not.toBeNull();
      await undoToday(w.db, who(KAVYA), r.undo!.id, NOW, send);
    }
    expect([w.t().clinic_leave_requests![0]!.status, w.t().clinic_online_requests![0]!.status, w.t().course_requests![0]!.status]).toEqual(["pending", "pending", "waiting"]);
    expect([sent, w.t().notifications]).toEqual([[], []]);
  });

  it("the student changed the number: refused, nothing changed and nothing held", async () => {
    const w = world();
    await expect(yes(w, { door: "paper", paperId: PAPER, decision: "accept", cases: 2 })).rejects.toMatchObject({ code: "conflict" });
    expect([w.t().clinic_case_papers![0]!.status, w.t().notice_holds]).toEqual(["submitted", []]);
  });

  it("an admin who only looks is refused at every door", async () => {
    const w = world();
    for (const b of [{ door: "request", source: "leave", id: LEAVE, decision: "approve" }, { door: "paper", paperId: PAPER, decision: "accept", cases: 1 }, { door: "course", id: id("ce000000"), decision: "approve" }, { door: "place", cohortId: ONE, roundId: id("0d0d0d0d"), userId: SANA, date: "2027-01-06", batch: "evening" }] as TodayDecideBody[]) {
      await expect(yes(w, b, who(LOOKS, "view_admin")), b.door).rejects.toMatchObject({ code: "forbidden" });
    }
    expect(w.t().clinic_leave_requests![0]!.status).toBe("pending");
  });
});
