/**
 * Online attendance on samples (mock builds only, like ./mock-teams). The
 * server's routes and shapes (docs/app/ONLINE_ATTENDANCE.md) with state in
 * memory: requests, approve or decline, assign, Undo by action, and marks
 * that become online present once the class is over (./mock.ts asks
 * `hasMark` for each student and class).
 *
 * `setOnlineMock({ ready: false })` answers like a server before the
 * database step (reads `ready: false`, writes 503); `{ missing: true }` like
 * an older server with no such routes (404).
 */
import type { RawResponse } from "@/api/client";
import type * as W from "@/api/contract";
import { addDays, weekdayOf } from "./logic";
import { weekdayNumber } from "./contract";

type Sess = { id: string; date: string; start: string; end: string; kind: W.ClinicKind; title: string; cancelled: boolean; compulsory: boolean; cohortIds: string[] };
type Person = { id: string; name: string; roll: string; cohortId: string };
export type OnlineCtx = {
  method: string;
  seg: string[];
  query: Record<string, string>;
  body: Record<string, unknown>;
  who: string;
  today: string;
  me: string;
  cohortId: string;
  cohorts: W.ClinicCohortRef[];
  people: Person[];
  sessions: Sess[];
  inPerson: (userId: string, sessionId: string) => boolean;
  onLeave: (userId: string, sessionId: string) => boolean;
};

type Req = { id: string; userId: string; cohortId: string; sessionId: string; reason: string | null; status: W.ClinicOnlineStatus; decidedAt: string | null; decisionNote: string | null; createdAt: string; clientId: string | null };
type Mark = { id: string; userId: string; sessionId: string; batchId: string | null; requestId: string | null };
type Batch = W.ClinicOnlineBatch & { cohortId: string; marks: string[]; before: { id: string; status: W.ClinicOnlineStatus; decidedAt: string | null; decisionNote: string | null }[]; removed: Mark[] };
type St = { reqs: Req[]; marks: Mark[]; batches: Batch[]; seq: number };

let s: St | null = null;
let wanted = { ready: true, missing: false };

export function resetOnlineMock() {
  s = null;
  wanted = { ready: true, missing: false };
}
/** Tests: before the database step (`ready: false`), or an older server with no such routes (`missing`). */
export function setOnlineMock(o: { ready?: boolean; missing?: boolean }) {
  wanted = { ...wanted, ...o };
}

/** Take back one decision: it waits again and its online mark goes. False when it is not decided. */
export function takeBackOnlineMock(id: string): boolean {
  const r = s?.reqs.find((x) => x.id === id);
  if (!s || !r || (r.status !== "approved" && r.status !== "declined")) return false;
  Object.assign(r, { status: "pending", decidedAt: null, decisionNote: null });
  s.marks = s.marks.filter((m) => m.requestId !== id);
  return true;
}

const ok = <T,>(data: T): RawResponse => ({ status: 200, json: { ok: true, data } });
const fail = (status: number, code: string, message: string): RawResponse => ({ status, json: { ok: false, error: { code, message } } });
const at = (date: string, hm: string) => Date.parse(`${date}T${hm}:00+05:30`);
const IN_PERSON: W.ClinicKind[] = ["class", "early_class", "other"];
/** Scanning closes 60 minutes after the planned end: then a held mark is written. */
const over = (x: Sess) => Date.now() > at(x.date, x.end) + 3600_000;
const askUntil = (x: Sess) => new Date(at(x.date, x.end) + 48 * 3600_000).toISOString();

function seed(c: OnlineCtx): St {
  const st: St = { reqs: [], marks: [], batches: [], seq: 1 };
  // One waiting request from another student, on the last in-person class that is over.
  const past = c.sessions.filter((x) => IN_PERSON.includes(x.kind) && !x.cancelled && x.compulsory && x.date < c.today).sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  const other = c.people.find((p) => p.id !== c.me && p.cohortId === "c2");
  if (past && other) st.reqs.push({ id: "or1", userId: other.id, cohortId: other.cohortId, sessionId: past.id, reason: "College exam", status: "pending", decidedAt: null, decisionNote: null, createdAt: new Date(Date.now() - 3600_000).toISOString(), clientId: null });
  return st;
}

/** The held or written mark for one student and class (./mock.ts turns it into online present after the class). */
export function hasMark(userId: string, sessionId: string): boolean {
  return !!s?.marks.some((m) => m.userId === userId && m.sessionId === sessionId);
}

export function onlineRoute(c: OnlineCtx): RawResponse | null {
  const { seg, method } = c;
  const admin = seg[1] === "admin";
  const base = admin ? seg.slice(2) : seg.slice(1);
  if (base[0] !== "online") return null;
  if (wanted.missing) return fail(404, "not_found", "We could not find that.");
  const st = (s ??= seed(c));
  const sess = (id: string) => c.sessions.find((x) => x.id === id);
  const outSession = (x: Sess): W.ClinicOnlineSession => ({ id: x.id, date: x.date, start: x.start, end: x.end, title: x.title || "Class", kind: x.kind });
  const name = (id: string) => c.people.find((p) => p.id === id);
  const reqOut = (r: Req): W.ClinicOnlineQueueRow => ({ id: r.id, userId: r.userId, cohortId: r.cohortId, session: outSession(sess(r.sessionId)!), reason: r.reason, status: r.status, decidedAt: r.decidedAt, decisionNote: r.decisionNote, createdAt: r.createdAt, canWithdraw: r.status === "pending", name: name(r.userId)?.name ?? null, roll: name(r.userId)?.roll ?? null, over: Date.now() > at(sess(r.sessionId)!.date, sess(r.sessionId)!.end) });
  const write = method !== "GET";
  if (write && !wanted.ready) return fail(503, "unavailable", "Online attendance is not switched on yet.");
  const mark = (userId: string, sessionId: string, batchId: string | null, requestId: string | null): Mark | null => {
    if (st.marks.some((m) => m.userId === userId && m.sessionId === sessionId)) return null;
    const m = { id: `om${st.seq++}`, userId, sessionId, batchId, requestId };
    st.marks.push(m);
    return m;
  };

  if (!admin) {
    if (c.who !== "student") return fail(403, "forbidden", "This is for students.");
    const me = name(c.me)!;
    const mine = () => st.reqs.filter((r) => r.userId === c.me && r.status !== "withdrawn").sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    const choices = () =>
      c.sessions
        .filter((x) => IN_PERSON.includes(x.kind) && !x.cancelled && x.compulsory && x.cohortIds.includes(me.cohortId) && x.date <= addDays(c.today, 60) && Date.now() <= Date.parse(askUntil(x)) && !c.inPerson(c.me, x.id) && !c.onLeave(c.me, x.id))
        .map((x) => ({ ...outSession(x), askUntil: askUntil(x), past: Date.now() > at(x.date, x.end) }));
    if (method === "GET" && base.length === 1) {
      if (!wanted.ready) return ok<W.ClinicMyOnline>({ v: 1, ready: false, cohortId: me.cohortId, choices: [], requests: [] });
      return ok<W.ClinicMyOnline>({ v: 1, ready: true, cohortId: me.cohortId, choices: choices(), requests: mine().map(reqOut) });
    }
    if (method === "POST" && base.length === 1) {
      const ids = Array.isArray(c.body.sessionIds) ? (c.body.sessionIds as unknown[]).map(String) : [];
      if (!ids.length) return fail(400, "bad_request", "Pick at least one class.");
      const clientId = typeof c.body.clientId === "string" ? c.body.clientId : null;
      const again = clientId ? st.reqs.filter((r) => r.userId === c.me && r.clientId === clientId) : [];
      if (again.length) return ok<W.ClinicOnlineRequestResult>({ requests: again.map(reqOut) });
      const open = new Set(choices().map((x) => x.id));
      for (const id of ids) {
        const x = sess(id);
        if (!x || !open.has(id)) return fail(400, "bad_request", "One of those classes is over by more than 2 days or is not yours. Ask the admin.");
        if (st.reqs.some((r) => r.userId === c.me && r.sessionId === id && r.status !== "withdrawn")) return fail(409, "conflict", `You already asked for ${x.title}.`);
        if (c.inPerson(c.me, id)) return fail(409, "conflict", `You came to ${x.title} in person.`);
      }
      const reason = typeof c.body.reason === "string" && c.body.reason.trim() ? c.body.reason.trim().slice(0, 200) : null;
      const made = ids.map((id) => {
        const r: Req = { id: `or${st.seq++}`, userId: c.me, cohortId: me.cohortId, sessionId: id, reason, status: "pending", decidedAt: null, decisionNote: null, createdAt: new Date().toISOString(), clientId };
        st.reqs.push(r);
        return r;
      });
      return ok<W.ClinicOnlineRequestResult>({ requests: made.map(reqOut) });
    }
    if (method === "DELETE" && base.length === 2) {
      const r = st.reqs.find((x) => x.id === base[1] && x.userId === c.me);
      if (!r) return fail(404, "not_found", "That request is not here.");
      if (r.status !== "pending") return fail(409, "conflict", "This request is already decided. Talk to the admin.");
      r.status = "withdrawn";
      return ok<W.ClinicOnlineWithdrawResult>({ withdrawn: true });
    }
    return fail(404, "not_found", "We could not find that.");
  }

  // Admin (./mock.ts already refused students and a View Admin's writes).
  const people = c.people.filter((p) => p.cohortId === c.cohortId);
  if (method === "GET" && base.length === 1) {
    const list = st.reqs.filter((r) => r.cohortId === c.cohortId && r.status !== "withdrawn");
    const status = (["pending", "approved", "declined", "all"] as const).find((x) => x === c.query.status) ?? "pending";
    const shown = status === "all" ? list : list.filter((r) => r.status === status);
    return ok<W.ClinicOnlineQueue>({ v: 1, ready: wanted.ready, cohorts: c.cohorts, cohortId: c.cohortId, status, counts: { pending: list.filter((r) => r.status === "pending").length, approved: list.filter((r) => r.status === "approved").length, declined: list.filter((r) => r.status === "declined").length }, requests: wanted.ready ? shown.map(reqOut) : [] });
  }
  const newBatch = (kind: "assign" | "decide", students: number, sessions: number, reason: string | null): Batch => {
    const b: Batch = { id: `ob${st.seq++}`, kind, at: new Date().toISOString(), by: "Admin", students, sessions, reason, undone: false, cohortId: c.cohortId, marks: [], before: [], removed: [] };
    st.batches.unshift(b);
    return b;
  };
  if (method === "POST" && base[1] === "decide") {
    const ids = Array.isArray(c.body.ids) ? (c.body.ids as unknown[]).map(String) : [];
    const decision = c.body.decision === "decline" ? "declined" : "approved";
    const note = typeof c.body.note === "string" && c.body.note.trim() ? c.body.note.trim() : null;
    const hit = st.reqs.filter((r) => ids.includes(r.id) && r.status !== "withdrawn");
    const change = hit.filter((r) => r.status !== decision);
    if (!change.length) return ok<W.ClinicOnlineDecideResult>({ changed: 0, skipped: hit.length, batchId: null, requests: hit.map(reqOut) });
    const b = newBatch("decide", new Set(change.map((r) => r.userId)).size, new Set(change.map((r) => r.sessionId)).size, note);
    for (const r of change) {
      b.before.push({ id: r.id, status: r.status, decidedAt: r.decidedAt, decisionNote: r.decisionNote });
      r.status = decision;
      r.decidedAt = new Date().toISOString();
      r.decisionNote = note;
      if (decision === "approved") {
        const m = mark(r.userId, r.sessionId, b.id, r.id);
        if (m) b.marks.push(m.id);
      } else {
        const gone = st.marks.filter((m) => m.requestId === r.id);
        b.removed.push(...gone);
        st.marks = st.marks.filter((m) => m.requestId !== r.id);
      }
    }
    return ok<W.ClinicOnlineDecideResult>({ changed: change.length, skipped: hit.length - change.length, batchId: b.id, requests: hit.map(reqOut) });
  }
  if (base[1] === "assign") {
    const from = /^\d{4}-\d{2}-\d{2}$/.test(c.query.from ?? "") ? c.query.from! : c.today;
    const to = /^\d{4}-\d{2}-\d{2}$/.test(c.query.to ?? "") ? c.query.to! : addDays(c.today, 30);
    const inPerson = c.sessions.filter((x) => IN_PERSON.includes(x.kind) && !x.cancelled && x.cohortIds.includes(c.cohortId));
    if (method === "GET") {
      return ok<W.ClinicOnlineAssignOptions>({
        v: 1,
        ready: wanted.ready,
        cohorts: c.cohorts,
        cohortId: c.cohortId,
        from,
        to,
        students: wanted.ready ? people.map((p) => ({ userId: p.id, name: p.name, roll: p.roll })) : [],
        sessions: wanted.ready ? inPerson.filter((x) => x.date >= from && x.date <= to).sort((a, b) => (a.date === b.date ? (a.start < b.start ? -1 : 1) : a.date < b.date ? -1 : 1)).map(outSession) : [],
        batches: st.batches.filter((b) => b.cohortId === c.cohortId).map(({ id, kind, at: when, by, students, sessions, reason, undone }) => ({ id, kind, at: when, by, students, sessions, reason, undone })),
      });
    }
    const userIds = Array.isArray(c.body.userIds) ? (c.body.userIds as unknown[]).map(String).filter((id) => people.some((p) => p.id === id)) : [];
    if (!userIds.length) return fail(400, "bad_request", "Pick at least one student.");
    const rule = c.body.rule && typeof c.body.rule === "object" ? (c.body.rule as { weekdays?: unknown; from?: unknown; to?: unknown }) : null;
    let list: Sess[];
    if (rule) {
      const days = Array.isArray(rule.weekdays) ? rule.weekdays.map(Number) : [];
      const rf = String(rule.from ?? "");
      const rt = String(rule.to ?? "");
      if (!days.length || !/^\d{4}-\d{2}-\d{2}$/.test(rf) || !/^\d{4}-\d{2}-\d{2}$/.test(rt) || rt < rf) return fail(400, "bad_request", "Pick the weekdays and a start date before the end date.");
      list = inPerson.filter((x) => x.date >= rf && x.date <= rt && days.includes(weekdayNumber(weekdayOf(x.date))));
    } else {
      const ids = Array.isArray(c.body.sessionIds) ? (c.body.sessionIds as unknown[]).map(String) : [];
      if (!ids.length) return fail(400, "bad_request", "Pick at least one class.");
      list = inPerson.filter((x) => ids.includes(x.id));
    }
    const skipped = { already: 0, inPerson: 0, onLeave: 0 };
    const pairs: { u: string; x: Sess }[] = [];
    for (const u of userIds)
      for (const x of list) {
        if (st.marks.some((m) => m.userId === u && m.sessionId === x.id)) skipped.already++;
        else if (c.inPerson(u, x.id)) skipped.inPerson++;
        else if (c.onLeave(u, x.id)) skipped.onLeave++;
        else pairs.push({ u, x });
      }
    const marked = pairs.filter((p) => over(p.x)).length;
    const result = { sessions: list.map(outSession), students: userIds.length, marked, held: pairs.length - marked, skipped };
    if (c.body.dryRun === true || !pairs.length) return ok<W.ClinicOnlineAssignResult>({ batchId: null, ...result });
    const b = newBatch("assign", userIds.length, list.length, typeof c.body.reason === "string" && c.body.reason.trim() ? c.body.reason.trim() : null);
    for (const p of pairs) {
      const m = mark(p.u, p.x.id, b.id, null);
      if (m) b.marks.push(m.id);
    }
    return ok<W.ClinicOnlineAssignResult>({ batchId: b.id, ...result });
  }
  if (method === "POST" && base[1] === "undo") {
    const b = st.batches.find((x) => x.id === c.body.batchId);
    if (!b) return fail(404, "not_found", "That action is not here.");
    if (b.undone) return fail(409, "conflict", "This was already undone.");
    st.marks = st.marks.filter((m) => !b.marks.includes(m.id));
    st.marks.push(...b.removed);
    for (const was of b.before) {
      const r = st.reqs.find((x) => x.id === was.id);
      if (r) Object.assign(r, { status: was.status, decidedAt: was.decidedAt, decisionNote: was.decisionNote });
    }
    b.undone = true;
    return ok<W.ClinicOnlineUndoResult>({ undone: b.marks.length + b.before.length });
  }
  return fail(404, "not_found", "We could not find that.");
}
