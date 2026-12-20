/**
 * SAMPLE adaptive OPD for the browser build (EXPO_PUBLIC_API_MODE=mock): the
 * student's plan card, availability, cases and case papers (upload, take back,
 * open), and the admin's board, planner (Plan now, proposal Apply or Discard,
 * a refused run), a student's days (pin, unpin, add, remove, move), why this
 * date, history, and the papers review list. Answers in the server's shapes
 * (the adaptive OPD types in src/api/contract.ts). Called only from ./mock.ts,
 * which the app's mock server loads in mock builds, so a release build
 * carries none of it. This is not the real planner: days are dealt simply.
 *
 * `setPlanMock({ ready: false })` answers like a server before the OPD
 * planning database update (503 on the new routes, no plan block).
 */
import type { RawResponse } from "@/api/client";
import type * as W from "@/api/contract";
import { addDays, weekdayOf } from "./logic";
import type { TeamsCtx } from "./mock-teams";

type B = W.ClinicBatch;
type Day = { date: string; batch: B; pinned: boolean };
type Range = W.ClinicOpdAwayRange & { removedFrom?: W.ClinicOpdAwayRangeStatus };
type Stu = { ranges: Range[]; userId: string; status: W.ClinicOpdStudentStatus; priority: W.ClinicOpdPriority; durationKey: W.ClinicOpdDurationKey | null; weeks: number | null; shift: W.ClinicOpdShift | null; away: string[]; blocked: string[]; locked: boolean; note: string | null; days: Day[]; done: number; offline: number; required: number; changedAt: string | null };
type Paper = W.ClinicOpdPaper & { caseId: string; userId: string; clientId: string; reviewer: string | null };
type Case = { id: string; userId: string; source: W.ClinicOpdCaseSource; date: string; label: string | null; dueOn: string; completion?: W.ClinicOpdCaseCompletion; assignmentId?: string | null; voidReason?: string | null };
type Ev = W.ClinicOpdHistoryItem;
type St = { ready: boolean; mode: W.ClinicOpdEngineMode; version: number; students: Map<string, Stu>; cases: Case[]; papers: Paper[]; lastRun: W.ClinicOpdRun | null; proposal: (W.ClinicOpdRun & { changes: { userId: string; name: string | null; text: string }[] }) | null; events: Ev[]; seq: number; refuseNext: boolean; /** Travel groups: student to group id. */ pairs: Map<string, string>; emails: W.ClinicOpdEmailReminders; /** Rules changed on the rules screen. */ ruleSet: Partial<W.ClinicOpdRules>; offlineKeys: Map<string, string[]> };

const ok = <X,>(data: X): RawResponse => ({ status: 200, json: { ok: true, data } });
const fail = (status: number, code: string, message: string, details?: unknown): RawResponse => ({ status, json: { ok: false, error: { code, message, ...(details ? { details } : {}) } } });
const NOT_READY = "Automatic OPD planning is not switched on yet. It starts once the OPD planning database update is run.";
const HOURS: Record<B, { start: string; end: string }> = { morning: { start: "11:00", end: "14:00" }, evening: { start: "17:00", end: "20:00" } };
const SEATS = 6;
// Owner, 20 Dec 2026: any number of days away without the admin (the server allows up to a year at once).
const MAX_DAYS = 366;
/** The longest run of days away (a stretch or single dates joined when they touch: the next day, or only a Sunday between). */
function longestRun(dates: string[]): number {
  const ds = [...new Set(dates)].sort();
  let best = 0;
  let start: string | null = null;
  let prev: string | null = null;
  for (const d of ds) {
    if (!prev || !(d === addDays(prev, 1) || (d === addDays(prev, 2) && weekdayOf(addDays(prev, 1)) === "sun"))) start = d;
    prev = d;
    best = Math.max(best, Math.round((Date.parse(`${d}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86_400_000) + 1);
  }
  return best;
}
const spanDates = (from: string, to: string) => {
  const out: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
};
const liveRanges = (u: Stu) => u.ranges.filter((g) => !g.removedFrom && g.status !== "declined");
const LABEL: Record<string, string> = { "1m": "1 month", "2m": "2 months", "3m": "3 months" };
const iso = (date: string, hm = "10:00") => new Date(Date.parse(`${date}T${hm}:00+05:30`)).toISOString();
const short = (d: string) => {
  const [, m, dd] = d.split("-").map(Number);
  const W3 = { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" } as const;
  return `${W3[weekdayOf(d)]} ${dd} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][(m ?? 1) - 1]}`;
};
/** The next OPD dates (Monday, Wednesday and Friday) from a day on. */
function opdDates(from: string, n: number): string[] {
  const out: string[] = [];
  for (let d = from; out.length < n; d = addDays(d, 1)) if (["mon", "wed", "fri"].includes(weekdayOf(d))) out.push(d);
  return out;
}

let s: St | null = null;
let wanted = { ready: true, refuse: false, restoreNote: false };
export function resetPlanMock() {
  s = null;
  wanted = { ready: true, refuse: false, restoreNote: false };
}
/** Tests: before the database update (ready false), a planner run that breaks a rule (refuse), a restore whose follow-up step fails (restoreNote). */
export function setPlanMock(o: { ready?: boolean; refuse?: boolean; restoreNote?: boolean }) {
  wanted = { ...wanted, ...o };
  if (s) {
    s.ready = wanted.ready;
    s.refuseNext = wanted.refuse;
  }
}

function fresh(c: TeamsCtx): St {
  const st: St = { ready: wanted.ready, mode: "review", version: 7, students: new Map(), cases: [], papers: [], lastRun: null, proposal: null, events: [], seq: 1, refuseNext: wanted.refuse, pairs: new Map(), ruleSet: {}, offlineKeys: new Map(), emails: { cohortId: c.cohortId, enabled: false, everyDays: 7, sendTime: "18:00", audience: "active", subject: "Check your OPD schedule", body: "Hello {first_name}. Your OPD days are in the app: {link}", lastRunOn: null, nextSendAt: null, changeEmails: false, changeEmailsReady: true } };
  const today = c.today;
  const people = [...c.people, ...(c.others ?? [])];
  people.forEach((p, i) => {
    const kinds: W.ClinicOpdDurationKey[] = ["1m", "2m", "3m"];
    const status: W.ClinicOpdStudentStatus = p.id === c.me ? "active" : i % 7 === 3 ? "needs_details" : i % 7 === 5 ? "on_hold" : "active";
    const done = p.id === c.me ? 3 : i % 8;
    const required = 7;
    const shift: W.ClinicOpdShift | null = status === "needs_details" ? null : (p.batch ?? (i % 2 ? "evening" : "morning"));
    const days: Day[] = status === "active" && done < required ? opdDates(addDays(today, 1 + (i % 3)), 3).map((date) => ({ date, batch: shift === "evening" ? "evening" : "morning", pinned: false })) : [];
    st.students.set(p.id, { ranges: i === 2 ? [{ id: `rg-${p.id}`, from: addDays(today, 10), to: addDays(today, 49), days: 40, status: "pending", reason: "Exams at college", byAdmin: false, createdAt: iso(addDays(today, -1)) }] : [], userId: p.id, status, priority: i % 5 === 1 ? "high" : "normal", durationKey: status === "needs_details" ? null : kinds[i % 3]!, weeks: null, shift, away: [], blocked: [], locked: status !== "needs_details", note: null, days, done, offline: p.id === c.me ? 1 : 0, required, changedAt: i % 4 === 0 ? iso(addDays(today, -2)) : null });
  });
  // My cases: one to upload, one late, one approved, one done offline.
  const me = c.me;
  const mk = (id: string, userId: string, source: W.ClinicOpdCaseSource, date: string, dueOn: string, label: string | null = null) => st.cases.push({ id, userId, source, date, label, dueOn });
  mk("case-1", me, "opd", addDays(today, -1), addDays(today, 1));
  mk("case-2", me, "opd", addDays(today, -6), addDays(today, -4));
  mk("case-3", me, "opd", addDays(today, -9), addDays(today, -7));
  mk("case-4", me, "offline", addDays(today, -20), addDays(today, 10), "Done offline at the district hospital");
  const paper = (id: string, caseId: string, userId: string, status: Paper["status"], at: string, extra: Partial<Paper> = {}): Paper => ({ id, kind: "case", version: 1, status, bytes: 820_000, name: "case.pdf", uploadedAt: at, late: false, reviewedAt: null, reviewNote: null, caseId, userId, clientId: id, reviewer: null, ...extra });
  st.papers.push(paper("pp-3", "case-3", me, "approved", iso(addDays(today, -8)), { reviewedAt: iso(addDays(today, -7)), reviewer: "Dr Sarthak" }));
  // Other students' papers waiting for review.
  people
    .filter((p) => p.id !== me)
    .slice(0, 3)
    .forEach((p, i) => {
      mk(`case-o${i}`, p.id, "opd", addDays(today, -3 - i), addDays(today, -1 - i));
      st.cases[st.cases.length - 1]!.assignmentId = `as-o${i}`;
      st.papers.push(paper(`pp-o${i}`, `case-o${i}`, p.id, "submitted", iso(addDays(today, -2 - i)), { late: i === 2 }));
    });
  st.lastRun = { id: "run-1", trigger: "weekly", status: "applied", startedAt: iso(addDays(today, -1), "21:00"), finishedAt: iso(addDays(today, -1), "21:01"), counts: { added: 4, moved: 2, removed: 1, students: 5 }, violations: [], error: null, by: null };
  const first = people.find((p) => p.id !== me);
  st.events.push({ id: "ev-1", at: iso(addDays(today, -2)), userId: me, name: people.find((p) => p.id === me)?.name ?? null, action: "move", code: "seat_opened", auto: true, by: null, was: { date: addDays(today, 6), batch: "morning" }, now: { date: addDays(today, 2), batch: "morning" }, text: `Moved earlier to ${short(addDays(today, 2))}, morning. A seat opened when ${first?.name ?? "a student"} finished their cases.`, reason: null });
  return st;
}

/* ----------------------------------------------------------------- views */

const kindsOf = (): W.ClinicOpdPaperKind[] => ["case"];
function paperState(st: St, cs: Case, kind: W.ClinicOpdPaperKind, today: string): { state: W.ClinicOpdPaperState; current: Paper | null } {
  const cur = st.papers.filter((p) => p.caseId === cs.id && p.kind === kind && p.status !== "superseded" && p.status !== "abandoned" && p.status !== "uploading").sort((a, b) => b.version - a.version)[0] ?? null;
  if (!cur) return { state: cs.dueOn < today ? "overdue" : "pending", current: null };
  return { state: cur.status as W.ClinicOpdPaperState, current: cur };
}
const paperOut = (p: Paper): W.ClinicOpdPaper => ({ id: p.id, kind: p.kind, version: p.version, status: p.status, bytes: p.bytes, name: p.name, uploadedAt: p.uploadedAt, late: p.late, reviewedAt: p.reviewedAt, reviewNote: p.reviewNote });
function caseOut(st: St, cs: Case, today: string): W.ClinicOpdCase {
  return {
    id: cs.id,
    source: cs.source,
    completion: cs.completion ?? (cs.source === "offline" ? "verified" : "completed"),
    date: cs.date,
    label: cs.label,
    assignmentId: cs.assignmentId ?? null,
    paperDueOn: cs.dueOn,
    papers: kindsOf().map((k) => {
      const x = paperState(st, cs, k, today);
      return { kind: k, state: x.state, current: x.current ? paperOut(x.current) : null };
    }),
    history: st.papers.filter((p) => p.caseId === cs.id && p.status !== "uploading").sort((a, b) => b.version - a.version).map(paperOut),
  };
}
function papersOf(st: St, userId: string, today: string) {
  const out = { due: 0, overdue: 0, changes: 0, toReview: 0 };
  for (const cs of st.cases.filter((x) => x.userId === userId && x.completion !== "void"))
    for (const k of kindsOf()) {
      const x = paperState(st, cs, k, today);
      if (x.state === "pending") out.due++;
      if (x.state === "overdue") out.overdue++;
      if (x.state === "changes_requested" || x.state === "rejected") out.changes++;
      if (x.state === "submitted" || x.state === "under_review") out.toReview++;
    }
  return out;
}
const future = (u: Stu, today: string) => u.days.filter((d) => d.date >= today).sort((a, b) => (a.date < b.date ? -1 : 1));
function planStatus(u: Stu, today: string): W.ClinicOpdPlanStatus {
  if (u.status === "needs_details" || !u.durationKey || !u.shift) return "needs_details";
  if (u.status === "on_hold") return "on_hold";
  if (u.status === "finished_by_admin" || u.done >= u.required) return "finished";
  return future(u, today).length ? "scheduled" : "waiting";
}
function myPlan(st: St, c: TeamsCtx): W.ClinicMyOpdPlan | null {
  const u = st.students.get(c.me);
  if (!u) return null;
  const today = c.today;
  const p = papersOf(st, u.userId, today);
  const open = opdDates(today, 18).filter((d) => d <= addDays(today, 42));
  const ev = st.events.filter((e) => e.userId === c.me).slice(0, 10);
  return {
    status: planStatus(u, today),
    tentative: true,
    duration: u.durationKey ? { key: u.durationKey, weeks: u.weeks, label: LABEL[u.durationKey] ?? `${u.weeks ?? 0} weeks` } : null,
    startDate: addDays(today, -14),
    endDate: addDays(today, 16),
    shift: u.shift,
    upcoming: future(u, today).map((d, i) => ({ assignmentId: `pa-${u.userId}-${d.date}-${d.batch}`, date: d.date, batch: d.batch, ...HOURS[d.batch], pinned: d.pinned, teamMates: i === 0 ? 2 : 0 })),
    cases: { done: u.done + u.offline, offline: u.offline, required: u.required, remaining: Math.max(0, u.required - u.done - u.offline) },
    papers: { due: p.due, overdue: p.overdue, changes: p.changes },
    updates: ev.map((e) => ({ id: e.id, at: e.at, text: e.text, was: e.was, now: e.now })),
    availability: { ranges: [...u.ranges].filter((g) => !g.removedFrom).reverse(), maxRangeDays: MAX_DAYS, shift: u.shift, durationKey: u.durationKey, durationWeeks: u.weeks, away: u.away, blocked: u.blocked, canEdit: true, canEditDetails: !u.locked, editableFrom: addDays(today, 3), openDates: open },
  };
}
function lists(st: St, u: Stu, today: string): W.ClinicOpdBoardList[] {
  const out: W.ClinicOpdBoardList[] = [];
  const ps = planStatus(u, today);
  const p = papersOf(st, u.userId, today);
  if (ps === "waiting") out.push("waiting", "to_schedule");
  if (ps !== "finished" && u.done + u.offline < u.required) out.push("cases_left");
  if (p.due + p.overdue + p.changes) out.push("papers_upload");
  if (p.toReview) out.push("papers_review");
  if (ps === "finished") out.push("finished");
  if (ps === "needs_details") out.push("not_started");
  if (u.changedAt && u.changedAt >= iso(addDays(today, -7))) out.push("changed_week");
  return out;
}
function rowOf(st: St, c: TeamsCtx, u: Stu): W.ClinicOpdBoardRow {
  const p = [...c.people, ...(c.others ?? [])].find((x) => x.id === u.userId);
  const pp = papersOf(st, u.userId, c.today);
  const next = future(u, c.today)[0];
  const ps = planStatus(u, c.today);
  return {
    userId: u.userId,
    name: p?.name ?? null,
    roll: p?.roll ?? null,
    status: ps === "needs_details" ? "needs_details" : u.status,
    priority: u.priority,
    duration: u.durationKey ? { key: u.durationKey, weeks: u.weeks, label: LABEL[u.durationKey] ?? `${u.weeks ?? 0} weeks` } : null,
    shift: u.shift,
    startDate: addDays(c.today, -14),
    endDate: addDays(c.today, 16),
    cases: { done: u.done + u.offline, offline: u.offline, required: u.required, remaining: Math.max(0, u.required - u.done - u.offline) },
    next: next ? { date: next.date, batch: next.batch } : null,
    papers: { due: pp.due, overdue: pp.overdue, toReview: pp.toReview },
    lists: lists(st, u, c.today),
    note: ps === "waiting" ? "No free seat on the days they can come" : ps === "needs_details" ? "Internship details missing" : null,
    ...{ staffNote: u.note, ranges: [...u.ranges].filter((g) => !g.removedFrom).reverse() },
    travelsWith: groupOf(st, u.userId)
      .filter((id) => id !== u.userId)
      .map((id) => ({ userId: id, name: [...c.people, ...(c.others ?? [])].find((x) => x.id === id)?.name ?? null, roll: [...c.people, ...(c.others ?? [])].find((x) => x.id === id)?.roll ?? null })),
  };
}
/** Everyone in this student's travel group (themselves included), or nobody. */
function groupOf(st: St, userId: string): string[] {
  const g = st.pairs.get(userId);
  return g ? [...st.pairs].filter(([, x]) => x === g).map(([id]) => id) : [];
}
function rules(st: St): W.ClinicOpdRules {
  return { mode: st.mode, holdDays: 2, noticeDays: 2, changeBudget: 2, minGainDays: 2, maxPerWeek: 3, bump: "high_only", expectedCasesPerVisit: 2, weeklyRunDay: 0, weeklyRunTime: "21:00", autoTopUps: true, docGraceDays: 2, offlineDocDays: 14, paperMaxMb: 15, docKinds: ["case"], startRules: [], ...st.ruleSet, version: st.version };
}
function board(st: St, c: TeamsCtx, who: string): W.ClinicOpdBoard {
  const rows = c.people.map((p) => st.students.get(p.id)).filter((u): u is Stu => !!u).map((u) => rowOf(st, c, u));
  const counts = Object.fromEntries(["to_schedule", "waiting", "cases_left", "papers_upload", "papers_review", "finished", "not_started", "changed_week"].map((k) => [k, rows.filter((r) => r.lists.includes(k as W.ClinicOpdBoardList)).length])) as Record<W.ClinicOpdBoardList, number>;
  const d1 = opdDates(addDays(c.today, 1), 1)[0]!;
  return {
    v: 1,
    cohortId: c.cohortId,
    cohorts: [{ id: "c2", name: "Cohort Two", completed: false }, { id: "c1", name: "Cohort One", completed: true }],
    readOnly: c.cohortId === "c1",
    canWrite: who === "admin" && c.cohortId !== "c1",
    counts,
    rows,
    free: [{ date: d1, batch: "evening", free: 2, text: `${short(d1)}, evening: 2 free. Too close to fill by itself.` }],
    needsFix: [],
    rules: rules(st),
    lastRun: st.lastRun,
    proposal: st.proposal,
    awayRequests: c.people.flatMap((p) => (st.students.get(p.id)?.ranges ?? []).filter((g) => g.status === "pending" && !g.removedFrom).map((g) => ({ ...g, userId: p.id, name: p.name }))),
    pairSplits: [],
    dirty: st.proposal ? null : { since: iso(c.today, "09:00"), reasons: ["A case log was sent"] },
  };
}

/* ---------------------------------------------------------------- routes */

/** The plan block for GET /clinic/opd (nothing before the database update). */
export function planFields(c: TeamsCtx): { plan?: W.ClinicMyOpdPlan } {
  const st = (s ??= fresh(c));
  if (!st.ready) return {};
  const plan = myPlan(st, c);
  return plan ? { plan } : {};
}
/** GET /clinic/leave's days off block (the same stretches as the OPD page); absent before OPD is set up. */
export function leaveDaysOff(c: TeamsCtx): W.ClinicMyLeaveDaysOff | undefined {
  const st = (s ??= fresh(c));
  const me = st.ready ? st.students.get(c.me) : undefined;
  if (!me) return undefined;
  const ranges = me.ranges.filter((g) => !g.removedFrom).map(({ removedFrom: _r, ...g }) => g);
  return { ranges: ranges.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)), editableFrom: addDays(c.today, 3), today: c.today, maxDays: MAX_DAYS, reasonMax: 300 };
}

/** GET /clinic/admin/leave's days off: the stretches students made, with the queue's status filter (rejected = declined). */
export function queueDaysOff(c: TeamsCtx, status: string): W.ClinicLeaveQueueDaysOff[] | undefined {
  const st = (s ??= fresh(c));
  if (!st.ready) return undefined;
  const want = status === "all" ? null : status === "rejected" ? "declined" : status === "cancelled" ? "none" : status;
  const nameOf = (id: string) => [...c.people, ...(c.others ?? [])].find((p) => p.id === id) ?? null;
  return [...st.students.values()].flatMap((u) =>
    u.ranges
      .filter((g) => !g.removedFrom && !g.byAdmin && (want === null || g.status === want))
      .map(({ removedFrom: _r, ...g }) => ({ ...g, userId: u.userId, cohortId: c.cohortId, name: nameOf(u.userId)?.name ?? null, roll: nameOf(u.userId)?.roll ?? null })),
  );
}

/** The OPD line for GET /clinic/today. */
export function todayPlanFields(c: TeamsCtx): W.ClinicTodayOpdPlanFields {
  const st = (s ??= fresh(c));
  if (!st.ready) return {};
  const p = myPlan(st, c);
  if (!p) return {};
  const n = p.upcoming[0];
  return { opdPlan: { status: p.status, next: n ? { date: n.date, batch: n.batch, start: n.start, end: n.end } : null, casesDone: p.cases.done, casesRequired: p.cases.required, papersDue: p.papers.due + p.papers.overdue + p.papers.changes } };
}

const OWN = /^\/clinic\/opd\/(availability|cases|papers|away-ranges)/;
const ADMIN = /^\/clinic\/admin\/opd\/(board|engine|days|students|why|history|papers|away-ranges|pairs|email-reminders|cases|case-logs|start-rules)/;

/** The new routes; null for every other path. `base` is GET /clinic/opd's answer, for the availability save. */
export function planRoute(c: TeamsCtx, path: string, base?: () => W.ClinicMyOpd): RawResponse | null {
  const admin = path.startsWith("/clinic/admin");
  if (!(admin ? ADMIN : OWN).test(path)) return null;
  const st = (s ??= fresh(c));
  if (!st.ready) return admin || c.method !== "GET" || !path.endsWith("/cases") ? fail(503, "unavailable", NOT_READY) : ok({ v: 1, cohortId: null, maxBytes: 15 * 1024 * 1024, kinds: [], cases: [] });
  const { method, body: b, today } = c;
  const seg = path.split("/").filter(Boolean);
  const nameOf = (id: string) => [...c.people, ...(c.others ?? [])].find((p) => p.id === id)?.name ?? null;
  const event = (userId: string | null, action: string, text: string, was: W.ClinicOpdSeat | null, now: W.ClinicOpdSeat | null, reason: string | null = null) => st.events.unshift({ id: `ev-${++st.seq}`, at: new Date().toISOString(), userId, name: userId ? nameOf(userId) : null, action, code: null, auto: false, by: "You", was, now, text, reason });

  if (!admin) {
    const me = st.students.get(c.me);
    if (!me) return fail(404, "not_found", "That could not be found.");
    if (method === "PUT" && seg[2] === "availability") {
      const away = Array.isArray(b.away) ? (b.away as unknown[]).filter((x): x is string => typeof x === "string") : null;
      if (b.shift !== undefined || b.durationKey !== undefined) {
        if (me.locked) return fail(409, "conflict", "Your time of day is set. Ask the admin to change it.");
        if (!["morning", "evening", "both"].includes(String(b.shift))) return fail(400, "bad_request", "Choose a time of day.");
        // The internship length is the admin's; a length the student sends only fills a blank.
        if (!me.durationKey && ["1m", "2m", "3m", "other"].includes(String(b.durationKey))) {
          me.durationKey = b.durationKey as W.ClinicOpdDurationKey;
          me.weeks = me.durationKey === "other" ? Number(b.durationWeeks) || 6 : null;
        }
        me.shift = b.shift as W.ClinicOpdShift;
        me.locked = true;
        if (me.status === "needs_details") me.status = "active";
      }
      if (away) {
        const next = [...me.away.filter((d) => d < addDays(today, 3)), ...away].sort();
        if (longestRun([...next, ...liveRanges(me).flatMap((g) => spanDates(g.from, g.to))]) > MAX_DAYS) return fail(400, "bad_request", `That makes more than ${MAX_DAYS} days in a row away. Add it as a stretch under Away for a week or more, so the admin can approve it.`);
        me.away = next;
      }
      return ok({ ...(base ? base() : {}), plan: myPlan(st, c) });
    }
    if (seg[2] === "away-ranges") {
      if (method === "POST" && seg.length === 3) {
        const from = String(b.from);
        const to = String(b.to);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || to < from) return fail(400, "bad_request", "Pick the first and last day again.");
        // From the Leave screen (ask): a reason is needed; starting soon waits for the admin instead of being refused.
        if (b.ask && String(b.reason ?? "").trim().length < 2) return fail(400, "bad_request", "Write the reason, so the admin can decide.");
        if (b.ask && from < today) return fail(400, "bad_request", "Days that are over cannot be asked for. Start on today or a later day.");
        if (!b.ask && from < addDays(today, 3)) return fail(400, "bad_request", `Days away can be set from ${short(addDays(today, 3))} on. Ask the admin for earlier days.`);
        const days = spanDates(from, to).length;
        const block = longestRun([...spanDates(from, to), ...me.away, ...liveRanges(me).flatMap((g) => spanDates(g.from, g.to))]);
        const g: Range = { id: `rg-${++st.seq}`, from, to, days, status: block > MAX_DAYS || from < addDays(today, 3) ? "pending" : "approved", reason: typeof b.reason === "string" && b.reason ? b.reason : null, byAdmin: false, createdAt: new Date().toISOString() };
        me.ranges.push(g);
        return ok<W.ClinicOpdAwayRangeResult>({ range: g, plan: myPlan(st, c)! });
      }
      if (method === "DELETE" && seg.length === 4) {
        const g = me.ranges.find((x) => x.id === decodeURIComponent(seg[3]!) && !x.removedFrom);
        if (!g) return fail(404, "not_found", "That stretch of days away was not found. Reload and try again.");
        if (!(g.status === "pending" || (g.status === "approved" && g.from >= addDays(today, 3)))) return fail(409, "conflict", "This stretch has started or is too close. Ask the admin to change it.");
        g.removedFrom = g.status;
        return ok<W.ClinicOpdAwayRangeResult>({ range: null, plan: myPlan(st, c)! });
      }
    }
    if (method === "GET" && seg.length === 3 && seg[2] === "cases") return ok<W.ClinicMyOpdCases>({ v: 1, cohortId: "c2", maxBytes: 15 * 1024 * 1024, kinds: kindsOf(), cases: st.cases.filter((x) => x.userId === c.me).map((x) => caseOut(st, x, today)) });
    if (method === "POST" && seg[2] === "cases" && seg[4] === "papers" && seg[5] === "upload") {
      const cs = st.cases.find((x) => x.id === decodeURIComponent(seg[3]!) && x.userId === c.me);
      if (!cs) return fail(404, "not_found", "That case was not found.");
      if (Number(b.bytes) > 15 * 1024 * 1024) return fail(422, "bad_request", "This file is too big. The most is 15 MB.");
      const kind = (b.kind as W.ClinicOpdPaperKind) ?? "case";
      let p = st.papers.find((x) => x.clientId === b.clientId && x.userId === c.me);
      if (!p) {
        const version = st.papers.filter((x) => x.caseId === cs.id && x.kind === kind).reduce((n, x) => Math.max(n, x.version), 0) + 1;
        p = { id: `pp-${++st.seq}`, kind, version, status: "uploading", bytes: Number(b.bytes) || null, name: typeof b.name === "string" ? b.name : null, uploadedAt: null, late: false, reviewedAt: null, reviewNote: null, caseId: cs.id, userId: c.me, clientId: String(b.clientId), reviewer: null };
        st.papers.push(p);
      }
      return ok<W.ClinicOpdPaperUpload>({ paperId: p.id, uploadUrl: `mock://papers/${p.id}`, method: "PUT", headers: { "Content-Type": "application/pdf" }, expiresAt: new Date(Date.now() + 600_000).toISOString(), maxBytes: 15 * 1024 * 1024 });
    }
    const p = seg[2] === "papers" ? st.papers.find((x) => x.id === decodeURIComponent(seg[3] ?? "") && x.userId === c.me) : undefined;
    if (seg[2] === "papers" && !p) return fail(404, "not_found", "That paper was not found.");
    if (p && method === "POST" && seg[4] === "done") {
      const cs = st.cases.find((x) => x.id === p.caseId)!;
      if (p.status === "uploading") {
        for (const o of st.papers) if (o !== p && o.caseId === p.caseId && o.kind === p.kind && o.status !== "superseded") o.status = "superseded";
        Object.assign(p, { status: "submitted", uploadedAt: new Date().toISOString(), late: cs.dueOn < today });
      }
      return ok<W.ClinicOpdPaperDone>({ paper: paperOut(p), case: caseOut(st, cs, today) });
    }
    if (p && method === "GET" && seg[4] === "file") return ok<W.ClinicOpdFileLink>({ url: "https://example.com/paper.pdf", expiresAt: new Date(Date.now() + 300_000).toISOString() });
    if (p && method === "DELETE" && seg.length === 4) {
      if (p.status !== "submitted") return fail(409, "conflict", "This paper is already being reviewed, so it cannot be taken back.");
      st.papers = st.papers.filter((x) => x !== p);
      const prev = st.papers.filter((x) => x.caseId === p.caseId && x.kind === p.kind).sort((a, b2) => b2.version - a.version)[0];
      if (prev && prev.status === "superseded") prev.status = "changes_requested";
      return ok(caseOut(st, st.cases.find((x) => x.id === p.caseId)!, today));
    }
    return fail(404, "not_found", "That could not be found.");
  }

  /* admin */
  const part = seg[3];
  const write = method !== "GET";
  if (write && c.cohortId === "c1") return fail(409, "conflict", "This batch has ended, so it is view only. Reopen the batch to change anything.");
  if (part === "board" && method === "GET") return ok(board(st, c, c.who));
  if (part === "engine" && method === "PATCH" && seg.length === 4) {
    if (b.mode === "off" || b.mode === "review" || b.mode === "auto") st.mode = b.mode;
    const keys = ["holdDays", "noticeDays", "changeBudget", "minGainDays", "maxPerWeek", "bump", "expectedCasesPerVisit", "weeklyRunDay", "weeklyRunTime", "autoTopUps", "docGraceDays", "offlineDocDays", "paperMaxMb", "docKinds"] as const;
    if (typeof b.maxPerWeek === "number" && (b.maxPerWeek < 1 || b.maxPerWeek > 6)) return fail(400, "bad_request", "Most OPD days in a week: choose from 1 to 6.");
    st.ruleSet = { ...st.ruleSet, ...Object.fromEntries(keys.filter((k) => b[k] !== undefined).map((k) => [k, b[k]])) };
    return ok(rules(st));
  }
  if (part === "start-rules" && method === "PUT") {
    const list = Array.isArray(b.rules) ? (b.rules as { durationKey: W.ClinicOpdDurationKey; startDate: string | null }[]) : [];
    st.ruleSet = { ...st.ruleSet, startRules: list.filter((r): r is { durationKey: W.ClinicOpdDurationKey; startDate: string } => !!r.startDate) };
    return ok(rules(st));
  }
  if (part === "cases") {
    const caseView = (x: Case) => caseOut(st, x, today);
    if (method === "GET" && seg.length === 4) {
      const who = c.query.student ?? "";
      if (!st.students.has(who)) return fail(404, "not_found", "That student is not in this cohort.");
      return ok<W.ClinicMyOpdCases>({ v: 1, cohortId: c.cohortId, maxBytes: 15 * 1024 * 1024, kinds: kindsOf(), cases: st.cases.filter((x) => x.userId === who).map(caseView).sort((x, y) => (x.date < y.date ? 1 : -1)) });
    }
    if (method === "POST" && seg.length === 4) {
      const userId = typeof b.userId === "string" ? b.userId : "";
      const u = st.students.get(userId);
      if (!u) return fail(404, "not_found", "That student is not in this cohort.");
      const key = typeof b.clientId === "string" ? b.clientId : "";
      const seen = key ? st.offlineKeys.get(key) : undefined;
      if (seen) return ok(st.cases.filter((x) => seen.includes(x.id)).map(caseView));
      const n = typeof b.count === "number" ? b.count : 0;
      if (!Number.isInteger(n) || n < 1 || n > 50) return fail(400, "bad_request", "Write how many cases, from 1 to 50.");
      const ids = Array.from({ length: n }, () => `case-x${++st.seq}`);
      for (const id of ids) st.cases.push({ id, userId, source: "offline", date: today, label: null, dueOn: addDays(today, 14), completion: b.verified ? "verified" : "completed" });
      u.offline += n;
      if (key) st.offlineKeys.set(key, ids);
      return ok(st.cases.filter((x) => ids.includes(x.id)).map(caseView));
    }
    if (method === "PATCH" && seg.length === 5) {
      const cs = st.cases.find((x) => x.id === decodeURIComponent(seg[4]!));
      if (!cs) return fail(404, "not_found", "That case was not found.");
      if (typeof b.date === "string") {
        if (b.date > today) return fail(400, "bad_request", "A case date cannot be in the future.");
        if (cs.assignmentId) return fail(400, "bad_request", "This case belongs to an OPD day. Correct that day's case count instead.");
        cs.date = b.date;
      }
      if (b.label !== undefined) cs.label = typeof b.label === "string" && b.label.trim() ? b.label.trim() : null;
      const was = cs.completion ?? (cs.source === "offline" ? "verified" : "completed");
      if (typeof b.verified === "boolean" && was !== "void") cs.completion = b.verified ? "verified" : "completed";
      if (b.void === true && was !== "void") {
        if (typeof b.reason !== "string" || !b.reason.trim()) return fail(400, "bad_request", "Say why this case is marked not done.");
        if (st.papers.some((p) => p.caseId === cs.id && p.status !== "superseded" && p.status !== "abandoned")) return fail(409, "conflict", "A paper is uploaded for this case, so it cannot be marked not done. Move the paper to another case first.");
        cs.completion = "void";
        cs.voidReason = b.reason.trim();
      } else if (b.void === false && was === "void") {
        cs.completion = cs.source === "offline" ? "verified" : "completed";
        cs.voidReason = null;
      }
      return ok(caseView(cs));
    }
  }
  if (part === "case-logs" && method === "POST" && seg[4] === "catch-up") return ok({ ok: true, logs: 4, added: 1, restored: 0, voided: 0, blocked: 0 });
  if (part === "case-logs" && method === "PATCH" && seg.length === 5) {
    const aid = decodeURIComponent(seg[4]!);
    const mine = st.cases.filter((x) => x.assignmentId === aid);
    if (!mine.length) return fail(404, "not_found", "That OPD day was not found.");
    if (typeof b.reason !== "string" || !b.reason.trim()) return fail(400, "bad_request", "Say why the count changes.");
    const n = b.absent ? 0 : typeof b.cases === "number" ? b.cases : 0;
    const live = mine.filter((x) => x.completion !== "void");
    if (n < live.length) for (const x of live.slice(n)) x.completion = "void";
    else {
      const dead = mine.filter((x) => x.completion === "void");
      for (let i = live.length; i < n; i++) {
        const back = dead.shift();
        if (back) back.completion = "completed";
        else st.cases.push({ ...mine[0]!, id: `case-x${++st.seq}`, completion: "completed" });
      }
    }
    const first = mine[0]!;
    return ok<W.ClinicVisit>({ assignmentId: aid, date: first.date, batch: "morning", start: "11:00", end: "14:00", sessionId: null, state: n || !b.absent ? "done" : "absent", log: { cases: n, absent: !!b.absent, note: null } });
  }
  if (part === "engine" && method === "POST" && seg[4] === "run") {
    if (st.mode === "off") return fail(409, "conflict", "Automatic planning is off for this cohort. Set it to Show me first or On.");
    if (typeof b.version === "number" && b.version !== st.version) return fail(409, "conflict", "The schedule just changed. Reload and try again.", { status: "stale", version: st.version });
    const id = `run-${++st.seq}`;
    const at = new Date().toISOString();
    if (st.refuseNext) {
      st.refuseNext = false;
      const u = c.people[0];
      const d = opdDates(addDays(today, 2), 1)[0]!;
      st.lastRun = { id, trigger: "manual", status: "refused", startedAt: at, finishedAt: at, counts: { added: 0, moved: 0, removed: 0, students: 0 }, violations: [{ rule: "seats", userId: u?.id ?? null, name: u?.name ?? null, date: d, batch: "morning", text: `${short(d)}, morning would have 7 students for 6 seats.` }], error: null, by: "You" };
      return ok(st.lastRun);
    }
    const changes = c.people.slice(0, 3).map((p) => ({ userId: p.id, name: p.name, text: `${p.name}: ${short(opdDates(addDays(today, 5), 1)[0]!)} moved earlier to ${short(opdDates(addDays(today, 3), 1)[0]!)}.` }));
    const run: W.ClinicOpdRun = { id, trigger: "manual", status: st.mode === "review" ? "proposed" : "applied", startedAt: at, finishedAt: at, counts: { added: 1, moved: 2, removed: 0, students: 3 }, violations: [], error: null, by: "You" };
    st.lastRun = run;
    if (st.mode === "review") st.proposal = { ...run, changes };
    else st.version++;
    return ok(run);
  }
  if (part === "engine" && seg[4] === "runs" && method === "POST") {
    const id = decodeURIComponent(seg[5] ?? "");
    if (!st.proposal || st.proposal.id !== id) return fail(409, "conflict", "This proposal is no longer waiting. Plan again to see the latest changes.");
    const act = seg[6];
    const run: W.ClinicOpdRun = { ...st.proposal, status: act === "apply" ? "applied" : "discarded", finishedAt: new Date().toISOString() };
    if (act === "apply") st.version++;
    st.proposal = null;
    st.lastRun = run;
    return ok(run);
  }
  if (part === "pairs") {
    const member = (id: string) => ({ userId: id, name: nameOf(id), roll: [...c.people, ...(c.others ?? [])].find((p) => p.id === id)?.roll ?? null });
    if (method === "POST") {
      const ids = Array.isArray(b.userIds) ? [...new Set((b.userIds as unknown[]).filter((x): x is string => typeof x === "string"))] : [];
      if (ids.length < 2 || ids.some((id) => !st.students.has(id))) return fail(400, "bad_request", "Pick two to four students of this cohort.");
      const g = ids.map((id) => st.pairs.get(id)).find(Boolean) ?? `pair-${++st.seq}`;
      const all = new Set([...[...st.pairs].filter(([, x]) => x === g).map(([id]) => id), ...ids]);
      if (all.size > 4) return fail(400, "bad_request", "A group can have at most four students.");
      for (const id of all) st.pairs.set(id, g);
      return ok<W.ClinicOpdPairResult>({ pairId: g, members: [...all].map(member) });
    }
    if (method === "DELETE") {
      const id = decodeURIComponent(seg[4] ?? "");
      const g = st.pairs.get(id);
      if (!g) return fail(404, "not_found", "This student is not linked to anyone. Reload and try again.");
      const was = groupOf(st, id);
      st.pairs.delete(id);
      const left = groupOf(st, was.find((x) => x !== id) ?? "");
      if (left.length < 2) for (const x of left) st.pairs.delete(x);
      return ok<W.ClinicOpdPairResult>({ pairId: g, members: was.map(member) });
    }
  }
  if (part === "email-reminders") {
    if (method === "GET") return ok(st.emails);
    if (method === "PUT") {
      const keep = ["enabled", "everyDays", "sendTime", "audience", "subject", "body", "changeEmails"] as const;
      st.emails = { ...st.emails, ...Object.fromEntries(keep.filter((k) => b[k] !== undefined).map((k) => [k, b[k]])) };
      if (!b.test) return ok(st.emails);
      if (b.testTo === "student") return fail(400, "bad_request", "Test emails go only to you or to a test account. Pick a test student, or send it to yourself.");
      return ok({ ...st.emails, test: { sent: true, reason: null } });
    }
  }
  if (part === "away-ranges") {
    const out = (u: Stu, g: Range) => ok<W.ClinicOpdAdminAwayRangeResult>({ range: { id: g.id, from: g.from, to: g.to, days: g.days, status: g.status, reason: g.reason, byAdmin: g.byAdmin, createdAt: g.createdAt, userId: u.userId } });
    if (method === "POST" && seg.length === 4) {
      const u = st.students.get(String(b.userId));
      if (!u) return fail(404, "not_found", "This student is not in this cohort.");
      const from = String(b.from);
      const to = String(b.to);
      if (to < from) return fail(400, "bad_request", "The last day is before the first day.");
      const g: Range = { id: `rg-${++st.seq}`, from, to, days: spanDates(from, to).length, status: (b.status as W.ClinicOpdAwayRangeStatus) ?? "approved", reason: typeof b.reason === "string" && b.reason ? b.reason : null, byAdmin: true, createdAt: new Date().toISOString() };
      u.ranges.push(g);
      return out(u, g);
    }
    const id = decodeURIComponent(seg[4] ?? "");
    const u = [...st.students.values()].find((x) => x.ranges.some((g) => g.id === id));
    const g = u?.ranges.find((x) => x.id === id);
    if (!u || !g) return fail(404, "not_found", "That stretch of days away was not found. Reload and try again.");
    if (method === "PATCH") {
      if (g.removedFrom && !b.status) return fail(404, "not_found", "That stretch of days away was not found. Reload and try again.");
      if (typeof b.from === "string") g.from = b.from;
      if (typeof b.to === "string") g.to = b.to;
      if (g.to < g.from) return fail(400, "bad_request", "The last day is before the first day.");
      g.days = spanDates(g.from, g.to).length;
      if (b.status) {
        g.status = b.status as W.ClinicOpdAwayRangeStatus;
        delete g.removedFrom;
      }
      return out(u, g);
    }
    if (method === "DELETE") {
      if (g.removedFrom) return fail(404, "not_found", "That stretch of days away was not found. Reload and try again.");
      g.removedFrom = g.status;
      return out(u, g);
    }
  }
  if (part === "days" && method === "POST") {
    if (b.version !== st.version) return fail(409, "conflict", "The schedule just changed. Reload and try again.", { status: "stale", version: st.version });
    const u = st.students.get(String(b.userId));
    if (!u) return fail(404, "not_found", "That student is not in this cohort.");
    const date = String(b.date);
    const batch = b.batch as B;
    // The week view reads the older published plan, so a day shown there may be new to this sample: take it as theirs.
    let has = u.days.find((d) => d.date === date && d.batch === batch);
    if (!has && b.action !== "add" && date >= today) u.days.push((has = { date, batch, pinned: false }));
    const seat = { date, batch };
    const used = (d: string, bt: B) => [...st.students.values()].filter((x) => x.days.some((y) => y.date === d && y.batch === bt)).length;
    const reason = typeof b.reason === "string" ? b.reason : null;
    switch (b.action) {
      case "pin":
      case "unpin":
        if (!has) return fail(404, "not_found", "That OPD day was not found.");
        has.pinned = b.action === "pin";
        event(u.userId, String(b.action), `${b.action === "pin" ? "Pinned" : "Unpinned"} ${short(date)}, ${batch}.`, seat, seat, reason);
        break;
      case "add":
        if (has) return fail(409, "conflict", "They already have this day.");
        if (date < today) return fail(422, "bad_request", "Pick today or a later date.");
        if (used(date, batch) >= SEATS && b.allowOver !== true) return fail(409, "conflict", "This session is full.", { status: "over_seats", sessions: [{ date, batch, used: used(date, batch), seats: SEATS }] });
        u.days.push({ date, batch, pinned: true });
        event(u.userId, "add", `Added ${short(date)}, ${batch}.`, null, seat, reason);
        break;
      case "remove": {
        if (!has) return fail(404, "not_found", "That OPD day was not found.");
        u.days = u.days.filter((d) => d !== has);
        const unblock = b.blockDate === true && !u.blocked.includes(date);
        if (unblock) u.blocked.push(date);
        event(u.userId, "remove", `Removed ${short(date)}, ${batch}.`, seat, null, reason);
        u.changedAt = new Date().toISOString();
        st.version++;
        return ok<W.ClinicOpdDayActionResult>({ version: st.version, row: rowOf(st, c, u), undo: { userId: u.userId, date, batch, pinned: has.pinned, origin: "engine", unblock, awayBefore: null } });
      }
      case "restore": {
        const r = (b.restore ?? {}) as Partial<W.ClinicOpdDayUndo>;
        if (!r.date || !r.batch || r.date < today) return fail(409, "conflict", "That day has passed, so it cannot be put back.");
        if (!u.days.some((d) => d.date === r.date && d.batch === r.batch)) u.days.push({ date: r.date, batch: r.batch, pinned: !!r.pinned });
        const blockLeft = r.unblock && wanted.restoreNote;
        if (r.unblock && !blockLeft) u.blocked = u.blocked.filter((x) => x !== r.date);
        event(u.userId, "restore", `Put back ${short(r.date)}, ${r.batch}.`, null, { date: r.date, batch: r.batch }, reason);
        u.changedAt = new Date().toISOString();
        st.version++;
        return ok<W.ClinicOpdDayActionResult>({ version: st.version, row: rowOf(st, c, u), ...(blockLeft ? { note: "The day is back, but the block on that date could not be taken away. Remove it under dates away." } : {}) });
      }
      case "move": {
        if (!has) return fail(404, "not_found", "That OPD day was not found.");
        const to = { date: String(b.toDate), batch: (b.toBatch as B) ?? batch };
        if (used(to.date, to.batch) >= SEATS && b.allowOver !== true) return fail(409, "conflict", "This session is full.", { status: "over_seats", sessions: [{ ...to, used: used(to.date, to.batch), seats: SEATS }] });
        Object.assign(has, to);
        event(u.userId, "move", `Moved from ${short(date)} to ${short(to.date)}, ${to.batch}.`, seat, to, reason);
        break;
      }
      default:
        return fail(400, "bad_request", "That action is not known.");
    }
    u.changedAt = new Date().toISOString();
    st.version++;
    return ok<W.ClinicOpdDayActionResult>({ version: st.version, row: rowOf(st, c, u) });
  }
  if (part === "students" && method === "PATCH") {
    const u = st.students.get(decodeURIComponent(seg[4] ?? ""));
    if (!u) return fail(404, "not_found", "That student is not in this cohort.");
    if (b.priority) u.priority = b.priority as W.ClinicOpdPriority;
    if (b.status) u.status = b.status as W.ClinicOpdStudentStatus;
    if (b.shift !== undefined) u.shift = b.shift as W.ClinicOpdShift | null;
    if (b.note !== undefined) u.note = (b.note as string | null) ?? null;
    if (b.unlockDetails === true) u.locked = false;
    event(u.userId, "student", "Planning details changed.", null, null, typeof b.reason === "string" ? b.reason : null);
    return ok(rowOf(st, c, u));
  }
  if (part === "why" && method === "GET") {
    const n = nameOf(c.query.user ?? "") ?? "This student";
    return ok<W.ClinicOpdWhy>({ why: [`${n} got this day. Normal priority. Needs 2 more visits. Free that day.`], others: ["Why not others: their OPD starts later, or they are away that day."], rules: ["Start date", "Session seats", "Hold window"] });
  }
  if (part === "history" && method === "GET") return ok<W.ClinicOpdHistory>({ v: 1, items: st.events.filter((e) => !c.query.user || e.userId === c.query.user), cursor: null });
  if (part === "papers") {
    const id = decodeURIComponent(seg[4] ?? "");
    if (method === "GET" && seg.length === 4) {
      const all = st.papers.filter((p) => p.status !== "uploading" && p.status !== "superseded" && c.people.some((x) => x.id === p.userId));
      const f = c.query.state ?? "";
      const pick = all.filter((p) => !f || (f === "waiting" ? p.status === "submitted" || p.status === "under_review" : f === "accepted" ? p.status === "approved" : f === "redo" ? p.status === "changes_requested" || p.status === "rejected" : f === "late" ? p.late : false));
      const missing = st.cases.filter((x) => c.people.some((p) => p.id === x.userId)).flatMap((cs) => kindsOf().map((k) => ({ cs, k, x: paperState(st, cs, k, today) }))).filter((m) => m.x.state === "overdue");
      const cs = (p: Paper) => st.cases.find((x) => x.id === p.caseId)!;
      return ok<W.ClinicOpdAdminPapers>({
        v: 1,
        cohortId: c.cohortId,
        canReview: c.who === "admin",
        papers: f === "missing" ? [] : pick.map((p) => ({ ...paperOut(p), caseId: p.caseId, userId: p.userId, name: nameOf(p.userId), roll: [...c.people].find((x) => x.id === p.userId)?.roll ?? null, caseDate: cs(p).date, caseSource: cs(p).source, dueOn: cs(p).dueOn, reviewer: p.reviewer })),
        cursor: null,
        missing: !f || f === "missing" ? missing.map((m) => ({ caseId: m.cs.id, userId: m.cs.userId, name: nameOf(m.cs.userId), roll: null, caseDate: m.cs.date, caseSource: m.cs.source, kind: m.k, dueOn: m.cs.dueOn, state: m.x.state })) : [],
        counts: { missing: missing.length, late: all.filter((p) => p.late).length, waiting: all.filter((p) => p.status === "submitted" || p.status === "under_review").length, accepted: all.filter((p) => p.status === "approved").length, redo: all.filter((p) => p.status === "changes_requested" || p.status === "rejected").length },
      });
    }
    const p = st.papers.find((x) => x.id === id);
    if (!p) return fail(404, "not_found", "That paper was not found.");
    if (method === "GET" && seg[5] === "file") {
      if (p.status === "submitted") p.status = "under_review";
      return ok<W.ClinicOpdFileLink>({ url: "https://example.com/paper.pdf", expiresAt: new Date(Date.now() + 300_000).toISOString() });
    }
    if (method === "POST" && seg[5] === "relink") {
      const to = st.cases.find((x) => x.id === b.caseId && x.userId === p.userId);
      if (!to) return fail(404, "not_found", "That case was not found for this student. Pick another case.");
      p.caseId = to.id;
      return ok<W.ClinicOpdAdminPaper>({ ...paperOut(p), caseId: p.caseId, userId: p.userId, name: nameOf(p.userId), roll: null, caseDate: to.date, caseSource: to.source, dueOn: to.dueOn, reviewer: p.reviewer });
    }
    if (method === "POST" && seg[5] === "review") {
      const d = b.decision;
      const note = typeof b.note === "string" ? b.note.trim() : "";
      if ((d === "changes" || d === "reject") && !note) return fail(400, "bad_request", "Write what needs to change, so the student knows what to fix.");
      p.status = d === "approve" ? "approved" : d === "changes" ? "changes_requested" : "rejected";
      Object.assign(p, { reviewNote: note || null, reviewedAt: new Date().toISOString(), reviewer: "You" });
      const cs = st.cases.find((x) => x.id === p.caseId)!;
      return ok<W.ClinicOpdAdminPaper>({ ...paperOut(p), caseId: p.caseId, userId: p.userId, name: nameOf(p.userId), roll: null, caseDate: cs.date, caseSource: cs.source, dueOn: cs.dueOn, reviewer: p.reviewer });
    }
  }
  return fail(404, "not_found", "That could not be found.");
}
