/**
 * The Students screens on today's server: each answer is put together from routes that exist.
 * What the server cannot do is not pretended: the field stays null, or the action is hidden (`has` in ./students.ts).
 */
import { cameFromOf, lostOf, stepOf, type PersonAdded } from "@/api/contract-crm";
import { adminCalls, getAll } from "@/admin/api";
import type { AddEmailSaved, AdminStudentRow, StudentDetail } from "@/admin/contract";
import type * as X from "@/admin/extra";
import { lectureCalls, liveCalls, personLecturesFrom, studentAccessFrom, learnerFrom, batchesFrom } from "@/admin/live";
import { opsCalls } from "@/admin/ops";
import { previewFrom, removalCalls, removalFrom } from "@/admin/remove";
import { arr, badgesFrom, certListFrom, certTypesFrom, cohortFrom, cohortsFrom, needHelpFrom, num, obj, peopleFrom, personPageFrom, safeActivity, safeDoubts, safeStudent, safeStudentList, str, strOr, studentDetailsFrom, studentMessagesFrom, studioFrom, studioSettingsFrom, thisWeekFrom } from "@/admin/safe";
import { newWriteKey } from "@/api/client";
import type * as W from "@/api/contract";
import type { BatchEndCheck } from "@/api/contract-day";
import { ApiFailure, messageOf } from "@/api/errors";
import { api } from "@/auth";
import { readAdminCases } from "@/clinic/papers";
import { readBoard, type Board } from "@/clinic/plan";
import { board as placeBoard, giveDay } from "./opd-live";
import { courseEndCalls, readAdmin, readLetter } from "@/course-end/api";
import { batchesOfRows, runningFirst, withFacts } from "./students-join";
import * as S from "./students-types";
import { dayWords, todayIn } from "../kit/date";

const enc = encodeURIComponent;
const get = (path: string, query?: Record<string, string | number | undefined>) => api.get<unknown>(path, query ? { query } : undefined);
const India = (iso: string | null | undefined): string | null => (iso ? (iso.length === 10 ? iso : todayIn(Date.parse(iso))) : null);
const short = (iso: string | null | undefined) => (iso ? dayWords(India(iso)!, true) : "");
const soft = <T>(p: Promise<T>, or: T): Promise<T> => p.catch(() => or);
const missing = (): never => {
  throw new ApiFailure("unavailable", "VIBHA cannot do this yet.", 503);
};

/* The planner's board of one batch has cases, next OPD, days away and notes in one answer. Kept half a minute. */
const boards = new Map<string, { at: number; p: Promise<Board | null> }>();
function board(id: string, now = false): Promise<Board | null> {
  const old = boards.get(id);
  if (old && !now && Date.now() - old.at < 30_000) return old.p;
  return soft<Board | null>(readNow(id), null);
}
/** Asked now. The answer is kept for the student's page; a failed one is not, so Try again really tries. */
async function readNow(id: string): Promise<Board> {
  const asked = get("/clinic/admin/opd/board", { cohort: id }).then(readBoard);
  const p = soft<Board | null>(asked, null);
  boards.set(id, { at: Date.now(), p });
  const b = await asked.catch((e: unknown) => {
    if (boards.get(id)?.p === p) boards.delete(id);
    throw e;
  });
  return b;
}
const forget = () => boards.clear();

const STATE = { upcoming: "soon", active: "running", ended: "ended" } as const;
async function batchList(): Promise<S.BatchInfo[]> {
  const [c, seen] = await Promise.all([get("/admin/cohorts").then(cohortsFrom), soft(get("/admin/batches").then(batchesFrom), [])]);
  return c.items.map((b) => {
    const tick = seen.find((s) => s.id === b.id);
    return { id: b.id, name: b.name, state: tick?.ended ? "ended" : STATE[b.status], starts: b.starts, ends: b.ends, size: b.members, hidden: tick?.seen === false };
  });
}

const REASON: Record<string, S.ReasonKey> = { attendance: "sessions", quiet: "quiet", cases: "cases", assignments: "tasks" };
/** What the student's own row says. */
function rowOf(r: AdminStudentRow): S.Student {
  const f = new Set(r.flags);
  const never = r.presence === "never";
  const fixes: S.Fix[] = [];
  if (f.has("login")) fixes.push("login");
  if (f.has("email-failing")) fixes.push("mail");
  if (f.has("no-mobile") || !r.mobileNumber) fixes.push("mobile");
  if (f.has("no-details")) fixes.push("details");
  return {
    id: r.id,
    name: r.name,
    photo: null,
    roll: r.rollNumber,
    email: r.email,
    mobile: r.mobileNumber,
    batches: r.cohorts,
    state: r.status,
    since: null,
    login: never ? (f.has("login") ? "expired" : "invited") : "in",
    loginDay: null,
    lecturesOnly: r.lecturesOnly,
    opd: false,
    startsOn: r.joinsOn ?? null,
    cases: null,
    nextOpd: undefined,
    sessions: null,
    lectures: { done: r.lecturesDone, open: r.lecturesAvailable },
    lastSeen: r.lastSeen,
    now: r.presence === "now",
    reasons: f.has("behind") ? [{ key: "lectures", words: `Only ${r.lecturesDone} of ${r.lecturesAvailable} lectures` }] : [],
    fixes,
    numberUnseen: r.numberUnseen === true,
    already: null,
    wrote: false,
    oftenLate: false,
  };
}
const opdFact = (b: W.ClinicOpdBoardRow): S.OpdFact => ({
  id: b.userId,
  onList: b.onList !== false,
  cases: { done: b.cases.done, asked: b.cases.required, extra: b.cases.extra ?? 0 },
  left: b.cases.remaining,
  papersDue: b.papers.due,
  next: b.next ? { date: b.next.date, with: b.travelsWith?.[0] ? { id: b.travelsWith[0].userId, name: b.travelsWith[0].name ?? "their partner" } : null } : null,
});
const helpFacts = (v: unknown): S.HelpFact[] => needHelpFrom(v).students.map((h) => ({ id: h.id, reasons: h.reasons.map((r) => ({ key: REASON[r.key] ?? "tasks", words: r.label })), wrote: h.messaged ?? null }));
/** Undefined: an older server does not say it. */
function hiddenFrom(v: unknown): S.HiddenBatches | undefined {
  if (v === undefined || v === null) return undefined;
  const h = obj(v);
  const people = arr(h.people).map(obj).map((p) => ({ id: str(p.id), name: str(p.name, "Student"), email: str(p.email), roll: strOr(p.roll), mobile: strOr(p.mobile), batch: str(p.batch, "a batch") })).filter((p) => p.id);
  return { batches: arr(h.batches).map(obj).map((b) => ({ id: str(b.id), name: str(b.name, "Batch") })).filter((b) => b.id), students: num(h.students, people.length), people };
}

const AT_SESSION: Record<string, [string, S.DayRow["tone"]]> = { present: ["Came", "good"], late: ["Came late", "good"], on_leave: ["On leave", "careful"], absent: ["Did not come", "problem"], left_early: ["Left early", "careful"] };
const isOpd = (kind: string) => kind.startsWith("opd");
async function clinicOf(id: string, batch: string | null): Promise<{ sessions: W.ClinicMySession[]; visits: W.ClinicVisit[]; leave: W.ClinicLeaveBalance | null; cases: { done: number; base: number; extra: number } | null } | null> {
  if (!batch) return null;
  return soft(
    get(`/clinic/admin/students/${enc(id)}`, { cohort: batch }).then((v) => {
      const r = obj(v);
      const l = obj(obj(r.row).leave);
      const c = obj(obj(r.row).cases);
      return { cases: typeof c.done === "number" ? { done: num(c.done), base: num(c.base), extra: arr(c.extras).reduce<number>((n, e) => n + num(obj(e).count), 0) } : null, sessions: arr<W.ClinicMySession>(r.sessions), visits: arr<W.ClinicVisit>(r.visits), leave: Object.keys(l).length ? (l as W.ClinicLeaveBalance) : null };
    }),
    null,
  );
}
async function home(id: string): Promise<{ s: ReturnType<typeof safeStudent>; batch: string | null; b: Board | null; row: W.ClinicOpdBoardRow | null }> {
  const found = safeStudent(await get(`/admin/students/${enc(id)}`));
  const s = found.cohorts.length > 1 ? { ...found, cohorts: runningFirst(found.cohorts, await soft(batchList(), [])) } : found;
  const batch = s.cohorts[0]?.id ?? null;
  const b = batch ? await board(batch) : null;
  return { s, batch, b, row: b?.rows.find((x) => x.userId === id) ?? null };
}

const STAGE_IN: Record<X.StageId, S.Stage> = { new: "new", contacted: "contacted", call_done: "called", fee_shared: "fee", joined: "joined", no_reply: "noReply", not_interested: "no" };
const STAGE_OUT: Record<S.Stage, X.StageId> = { new: "new", contacted: "contacted", called: "call_done", fee: "fee_shared", paid: "fee_shared", joined: "joined", noReply: "no_reply", no: "not_interested" };
function enquiryOf(p: X.PersonRow): S.Enquiry {
  const stage = STAGE_IN[p.stage];
  const src = (p.source ?? "").toLowerCase();
  return {
    key: p.key,
    name: p.name,
    email: p.email,
    phone: p.phone,
    stage: p.isStudent || p.studentId ? "joined" : p.paid ? "paid" : stage,
    asked: p.message ? "with a message" : p.source ? `through ${p.source}` : "about the course",
    message: p.message ?? null,
    source: p.source ?? "Not known",
    how: src.includes("form") ? "form" : src.includes("web") ? "website" : "other",
    day: India(p.enquiredAt) ?? India(p.invitedAt) ?? todayIn(),
    lastTouch: India(p.lastTouch),
    callBack: India(p.followUpAt),
    paid: p.paid ? { amount: p.paidAmount ?? null, day: India(p.paidAt) ?? todayIn() } : null,
    invited: !!p.invitedAt,
    studentId: p.studentId ?? null,
    batch: p.cohorts?.[0]?.name ?? null,
    step: p.step ?? stepOf({ stage: p.stage, paid: p.paid, student: p.isStudent || !!p.studentId }),
    from: p.from ?? cameFromOf(null, p.source),
    lost: p.lost ?? lostOf(p.stage, null),
    fresh: p.fresh ?? stage === "new",
  };
}

/** What he can read of each case. Nothing while the three sentences are not switched on. */
export function reflectionsOf(v: unknown): Map<string, NonNullable<S.CaseRow["reflection"]>> {
  const r = obj(v);
  if (r.ready !== true || r.on !== true) return new Map();
  const asks = arr(r.questions).map(obj).map((q) => ({ key: str(q.key), text: str(q.text) }));
  return new Map(
    arr(r.items).map(obj).flatMap((x) => {
      const w = obj(x.written);
      const says = obj(w.answers);
      const text = asks.map((q) => (strOr(says[q.key]) ? `${q.text}\n${str(says[q.key])}` : "")).filter(Boolean).join("\n\n");
      const written = x.state === "written";
      // From before it was switched on: asked for, never late, so nothing is said about it here.
      if (!str(x.caseId) || (!written && x.state !== "todo" && x.state !== "late")) return [];
      return [[str(x.caseId), { state: written ? ("written" as const) : x.state === "late" ? ("late" as const) : ("waiting" as const), due: India(strOr(x.dueAt)) ?? str(x.date), question: "Three sentences after the case", text: text || null, at: strOr(w.at), late: w.late === true }] as const];
    }),
  );
}

const GIVEN_STATE: Record<X.CertStatus, S.Given["state"]> = { valid: "valid", provisional: "runs", expired: "over", revoked: "cancelled", not_issued: "draft", draft: "draft" };
const MAIL = { sent: "Emailed", queued: "Waits for tomorrow", failed: "Did not arrive", not_sent: "Not emailed" } as const;
const ASK_TITLE = { letter: "Letter", certificate: "Printed certificate", data: "A copy of the data" } as const;
function askedOf(r: W.AdminCourseRequest): S.Asked {
  const stage: S.Asked["stage"] = r.status === "ready" ? "ready" : (r.step ?? (r.status === "preparing" ? "writing" : "asked"));
  const st = r.standing;
  return { id: r.id, kind: r.kind, studentId: r.userId, name: r.name ?? "Student", title: r.kind === "certificate" ? `${ASK_TITLE.certificate}, ${r.delivery === "post" ? "by post" : "to collect"}` : ASK_TITLE[r.kind], words: r.neededBy ? `Needed by ${dayWords(r.neededBy, true)}` : (r.purpose ?? "No date given"), stage, delivery: r.delivery, address: r.address ? `${r.address.address}, ${r.address.phone}` : null, standing: st?.cases ? `${st.cases.done} of ${st.cases.needed} cases` : null, day: India(r.createdAt) ?? todayIn() };
}
const RULE_WORD = (c: X.CertType) => c.ruleText || "You give it by hand";
const issue = (b: S.GiveBody): X.StudioIssueInput => ({ kind: b.kind, title: b.title, heading: b.heading, lead: b.lead, connector: b.connector, citation: b.citation || undefined, issuedOn: b.day, expiresOn: b.ends, signatories: b.signs.map((x) => ({ name: x.name, role: x.role, signatureFrom: x.picture })), recipients: b.people.map((p) => ({ userId: p.id, name: p.name })), email: true, replaces: b.replaces ?? null });

export const liveStudents: S.StudentsSource = {
  // One read and nothing else: whatever happens to the facts beside the names, the names are there.
  async list() {
    const raw = obj(await getAll("/admin/students", { limit: 200 }));
    const list = safeStudentList(raw);
    const students = list.items.map(rowOf);
    return { students, batches: batchesOfRows(students, list.cohorts), unchecked: [], hidden: hiddenFrom(raw.hidden), helpKnown: false };
  },
  sides: {
    batches: batchList,
    help: () => get("/admin/need-help").then(helpFacts),
    async gone() {
      const all = removalFrom(await get("/admin/removal")).people.filter((p) => p.state === "removed" && p.role === "student");
      return all.map((g): S.Student => ({ id: g.id, name: g.name, photo: null, roll: g.rollNumber, email: g.email ?? "", mobile: null, batches: [], state: "ended", since: India(g.removedAt), login: "in", loginDay: null, lecturesOnly: false, opd: false, startsOn: null, cases: null, nextOpd: undefined, sessions: null, lectures: { done: 0, open: 0 }, lastSeen: null, now: false, reasons: [], fixes: [], already: null, wrote: false, oftenLate: false }));
    },
    board: async (id) => (await readNow(id)).rows.map(opdFact),
  },
  async one(id) {
    const [{ s, batch, row }, help, det, msgs, certs, visits, asks] = await Promise.all([
      home(id),
      soft(get("/admin/need-help").then(helpFacts), null),
      soft(get(`/admin/students/${enc(id)}/details`).then(studentDetailsFrom), null),
      soft(get(`/admin/students/${enc(id)}/messages`).then(studentMessagesFrom), null),
      soft(get("/admin/certificates/issued", { student: id, limit: 50 }).then(certListFrom), null),
      Promise.resolve(null),
      soft(get("/admin/course-requests").then(readAdmin), null),
    ]);
    void visits;
    const v = withFacts(rowOf(s), row ? opdFact(row) : null, help?.find((x) => x.id === id) ?? null, true);
    const clinic = await clinicOf(id, batch);
    const past = (clinic?.sessions ?? []).filter((x) => !isOpd(x.kind) && x.required && x.my.mark);
    const ask = [...(asks?.waiting ?? []), ...(asks?.working ?? [])].find((a) => a.userId === id && a.kind === "letter");
    const m = msgs?.items[0];
    const n = certs?.items.filter((c) => c.status !== "revoked").length ?? 0;
    const due = (clinic?.visits ?? []).filter((x) => x.state === "due" && !x.sent);
    const seat = clinic?.visits.find((x) => x.date === v.nextOpd?.date);
    return {
      ...v,
      nextOpd: v.nextOpd ? { ...v.nextOpd, time: seat?.start ?? null } : v.nextOpd,
      sessions: past.length ? { came: past.filter((x) => x.my.mark !== "absent" && x.my.mark !== "on_leave").length, held: past.length, canMiss: null } : null,
      waits: { papers: row?.papers.toReview ?? 0, paperId: null, missing: due.length, missingSince: due[0]?.date ?? null, leave: null, lateMinutes: null, asked: ask ? { id: ask.id, words: "Asked for a letter" } : null },
      loginLine: v.state === "paused" ? "Paused" : v.login === "in" ? "Signed in, all fine" : v.login === "expired" ? "Cannot get in: the login link ran out" : "Invited, not opened yet",
      phone: s.phone ? { name: s.phone.name, used: s.phone.changesUsed, limit: s.phone.limit, again: India(s.phone.nextChangeAt) } : null,
      about: det?.hasDetails ? { city: det.values.city, study: det.values.qualification, work: det.values.occupation, changed: det.lastChange ? `Changed on ${short(det.lastChange.at)} by ${det.lastChange.by}` : null } : null,
      teamNumber: det?.teamNumber?.ready && !v.lecturesOnly ? { hidden: det.teamNumber.hidden, told: det.teamNumber.told, asked: det.teamNumber.asked } : null,
      firstDay: s.joinsOn ?? null,
      lastDay: India(s.expiresAt),
      lines: { learning: `${s.lectures.done} of ${s.lectures.total}. ${v.now ? "On VIBHA now" : v.lastSeen ? `Last here ${short(v.lastSeen)}` : "Never here yet"}`, messages: m ? (m.from === "reply" ? `They answered on ${short(m.at)}` : `${m.state}, ${short(m.at)}`) : "Nothing yet", certificates: `${n ? `${n} given` : "None yet"}${ask ? ". Asked for a letter" : ""}` },
      note: row?.staffNote ?? "",
      canWrite: s.canWrite,
    };
  },
  async messages(id) {
    const r = studentMessagesFrom(await get(`/admin/students/${enc(id)}/messages`));
    return r.items.map((m) => ({ id: m.id, at: m.at, title: m.title, words: m.from === "reply" ? "They wrote" : m.state, from: m.from === "reply" ? "them" : "you" }));
  },
  async days(id) {
    const { s, batch, row } = await home(id);
    const c = await clinicOf(id, batch);
    const today = todayIn();
    const rows: S.DayRow[] = [];
    for (const v of c?.visits ?? []) {
      const ahead = v.date >= today && v.state !== "done";
      const words = ahead ? (v.batch === "evening" ? "Evening" : "Morning") : v.state === "done" ? `Papers sent${v.log?.cases ? `, ${v.log.cases} ${v.log.cases === 1 ? "case" : "cases"}` : ""}` : v.state === "absent" ? "Did not come" : v.state === "on_leave" ? "On leave" : v.sent ? "Papers wait for you" : "No papers yet";
      rows.push({ id: v.assignmentId, kind: "opd", date: v.date, time: v.start ?? null, title: "OPD", words, tone: ahead ? null : v.state === "done" ? "good" : v.state === "absent" ? "problem" : "careful", ahead, fixed: false, why: [], to: null });
    }
    for (const x of (c?.sessions ?? []).filter((y) => !isOpd(y.kind) && y.status !== "cancelled")) {
      const ahead = !x.my.mark && x.date >= today;
      const [w, tone] = AT_SESSION[x.my.mark ?? ""] ?? ["Not marked", null];
      rows.push({ id: x.id, kind: "session", date: x.date, time: x.start, title: x.title, words: ahead ? (x.place ?? "Online") : w, tone: ahead ? null : tone, ahead, fixed: false, why: [], to: `/admin/session/${x.id}` });
    }
    rows.sort((a, b) => (a.ahead === b.ahead ? (a.ahead ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)) : a.ahead ? -1 : 1));
    return { rows, leave: c?.leave ? { used: c.leave.used, left: c.leave.left } : null, away: (row?.ranges ?? []).filter((r) => r.status !== "declined").map((r) => ({ id: r.id, from: r.from, to: r.to, reason: r.reason ?? "" })), partner: row?.travelsWith?.[0] ? { id: row.travelsWith[0].userId, name: row.travelsWith[0].name ?? "Partner" } : null, times: row?.shift ? { morning: "Mornings", evening: "Evenings", both: "Mornings or evenings" }[row.shift as string] ?? null : null, opd: !!row && row.onList !== false && !s.lecturesOnly, extra: row?.cases.extra ?? 0, firstDay: s.joinsOn ?? null, full: row?.cases.remaining === 0, batchId: batch };
  },
  async cases(id) {
    const { batch, row } = await home(id);
    const [raw, notes, clinic] = await Promise.all([batch ? get("/clinic/admin/opd/cases", { cohort: batch, student: id }) : null, batch ? soft(get("/clinic/admin/reflections", { cohort: batch, user: id }), null) : null, row ? null : clinicOf(id, batch)]);
    const list = raw ? readAdminCases(raw) : [];
    const n = list.length;
    const wrote = reflectionsOf(notes);
    return {
      asked: row ? row.cases.required - (row.cases.extra ?? 0) : (clinic?.cases?.base ?? 0),
      extra: row ? (row.cases.extra ?? 0) : (clinic?.cases?.extra ?? 0),
      done: row?.cases.done ?? clinic?.cases?.done ?? 0,
      batchId: batch,
      rows: list.map((c, i): S.CaseRow => {
        const p = c.papers.find((x) => x.kind === "case") ?? c.papers[0];
        const cur = p?.current ?? null;
        const papers: S.CaseRow["papers"] = cur?.status === "approved" ? "accepted" : cur?.status === "changes_requested" || cur?.status === "rejected" ? "back" : cur ? "sent" : c.source === "offline" ? "accepted" : "missing";
        return { id: c.id, n: n - i, date: c.date, name: c.label, papers, paperId: cur?.id ?? null, pages: null, remark: cur?.reviewNote ?? null, offline: c.source === "offline", extra: false, off: c.completion === "void" ? "Marked not done" : null, reflection: wrote.get(c.id) ?? null };
      }),
    };
  },
  async learning(id) {
    const [s, l, d] = await Promise.all([get(`/admin/students/${enc(id)}`).then(safeStudent), soft(get(`/admin/learning/${enc(id)}`).then(learnerFrom), null), soft(getAll("/admin/doubts", { student: id, limit: 50 }).then(safeDoubts), null)]);
    const detail = s.detail as unknown as StudentDetail | null;
    const lec = detail?.lectures ?? [];
    const last = [...lec].filter((x) => !x.done && x.watchedMin > 0).sort((a, b) => (b.at ?? "").localeCompare(a.at ?? ""))[0];
    const T_STATE: Record<string, string> = { sent: "Sent, waits for you", accepted: "Accepted", redo: "Asked to do it again", rejected: "Not accepted", returned: "Answered", not_done: "Not sent" };
    return {
      done: s.lectures.done,
      open: s.lectures.total,
      stopped: last ? { id: last.id, title: last.title, minute: Math.round(last.watchedMin) } : null,
      tasks: s.tasks ? { sent: s.tasks.mustDo.sent, total: s.tasks.mustDo.total, items: s.tasks.items.map((t) => ({ id: t.lessonId, title: t.lectureTitle, words: T_STATE[t.state] ?? t.state, due: t.required && t.state === "not_done", to: null })) } : null,
      lectures: lec.map((x) => ({ id: x.id, title: x.title, words: x.done ? `Watched, ${Math.round(x.watchedMin)} minutes` : x.watchedMin ? `Stopped at minute ${Math.round(x.watchedMin)}` : "Not opened", state: x.done ? ("done" as const) : x.watchedMin ? ("open" as const) : ("new" as const) })),
      // What waits stands first. A private concern says nothing here, as in every list.
      doubts: (d?.items ?? [])
        .map((x) => ({ id: x.id, title: x.kind === "complaint" ? "Private concern" : x.title, words: x.status === "hidden" ? "Hidden" : x.status === "open" && x.lastReplyBy !== "faculty" ? "Waits for an answer" : "Answered" }))
        .sort((a, b) => Number(b.words.startsWith("Waits")) - Number(a.words.startsWith("Waits"))),
      mixes: (l?.weak ?? []).map((w) => w.label),
      tests: (l?.modules ?? []).filter((m) => m.testPct !== null).map((m) => ({ title: m.title, words: `${m.testPct} of 100` })),
      days: (detail?.daily ?? []).slice(-14),
      recent: s.recent.slice(0, 40),
    };
  },
  async access(id) {
    const [a, l] = await Promise.all([get(`/admin/students/${enc(id)}/access`).then(studentAccessFrom), soft(get(`/admin/students/${enc(id)}/lectures`).then((v) => personLecturesFrom(v, id)), null)]);
    return { scope: a.scope === "full" ? "full" : "lectures", sections: a.sections, held: (l?.held ?? []).map((h) => ({ id: h.id, title: h.title, course: h.courseTitle, open: h.state === "open", given: h.given, from: h.fromCohorts.map((c) => c.name) })), others: (l?.others ?? []).map((o) => ({ id: o.id, title: o.title, course: o.courseTitle })) };
  },
  sections: async () => arr(obj(await get("/admin/access")).sections).map((x) => ({ key: str(obj(x).key), name: str(obj(x).name), group: str(obj(x).group, "Parts"), open: true })).filter((x) => x.key),
  async week(back) {
    const [w, a, h] = await Promise.all([get("/admin/this-week", { back }).then(thisWeekFrom), get("/admin/activity", { view: "all" }).then(safeActivity), soft(get("/admin/home"), null)]);
    void h;
    return { from: w.from, to: w.to, here: a.data.totals.active7, total: a.data.totals.students, begun: true, failed: w.failed, lines: w.lines.map((l) => ({ key: l.key, label: l.label, value: l.value, was: l.was ?? null, people: l.people.map((p) => ({ id: p.userId, name: p.name, note: p.note })) })), now: back ? [] : a.data.live.map((x) => ({ id: x.userId, name: x.name, where: x.where ?? x.meta })), places: a.data.pages };
  },
  batches: batchList,
  async batch(id) {
    const [c, all, help, end] = await Promise.all([get(`/admin/cohorts/${enc(id)}`).then((v) => cohortFrom(v, id)), batchList(), soft(get("/admin/need-help").then(needHelpFrom), null), soft<BatchEndCheck | null>(api.get<BatchEndCheck>(`/admin/cohorts/${enc(id)}/end-check`), null)]);
    const info = all.find((b) => b.id === id) ?? { id, name: c.name, state: STATE[c.status], starts: c.starts, ends: c.ends, size: c.members, hidden: false };
    const b = info.state === "running" ? await board(id) : null;
    const toRead = end ? num(end.papersWaiting) : (b?.rows.reduce((n, r) => n + r.papers.toReview, 0) ?? 0);
    const still = obj(end?.open);
    const more = (n: number, one: string, many: string, to: string) => (n ? [{ words: `${n} ${n === 1 ? one : many}`, to, papers: false }] : []);
    return { ...info, needHelp: help?.students.filter((x) => x.cohorts.includes(info.name)).length ?? 0, notIn: c.never, lectures: c.lectures, course: c.course, next: c.sessions.slice(0, 2).map((x) => ({ kind: "session" as const, words: `${x.title}, ${short(x.at)}`, to: "/admin/sessions" })), sent: c.messages.slice(0, 3).map((m) => ({ title: m.title, words: `${short(m.sentAt)}. ${m.opened} of ${m.total} opened it` })), open: [...(toRead ? [{ words: `${toRead} case ${toRead === 1 ? "paper" : "papers"} to read`, to: "/admin/opd/papers", papers: true }] : []), ...more(num(still.leave), "leave request", "leave requests", "/admin/opd/requests"), ...more(num(still.dayChanges), "day change asked", "day changes asked", "/admin/opd/requests"), ...more(num(still.daysAhead), "OPD day planned", "OPD days planned", "/admin/opd")] };
  },
  async certificates() {
    const [r, c] = await Promise.all([soft(get("/admin/course-requests").then(readAdmin), null), getAll("/admin/certificates/issued", { limit: 200 }).then(certListFrom)]);
    return { asked: [...(r?.waiting ?? []), ...(r?.working ?? [])].map(askedOf), emailsWait: c.waiting ?? 0, given: c.items.map((g) => ({ id: g.credentialId, studentId: g.recipientId || null, name: g.recipient, title: g.title, type: g.kind === "badge" ? ("badge" as const) : ("certificate" as const), kind: g.typeLabel ?? g.kind, day: India(g.issuedAt) ?? "", state: GIVEN_STATE[g.status], stateWords: g.statusLine ?? "Valid", email: g.email ?? "", emailWords: MAIL[g.emailStatus], emailBad: g.emailStatus === "failed", page: g.verifyUrl ?? null, canCorrect: g.canCorrect ?? false, hasPdf: g.hasPdf ?? false })) };
  },
  async giveSetup() {
    const [s, b] = await Promise.all([get("/admin/certificates/studio").then(studioFrom), soft(get("/admin/badges").then(badgesFrom), { items: [], canWrite: false, maxRecipients: 0 })]);
    const K = (id: S.GiveKind, name: string, about: string, heading: string, lead: string, connector: string, title: string) => ({ id, name, about, heading, lead, connector, title });
    return {
      kinds: [K("completion", "Completion", "For finishing the course", "Certificate of Completion", "This is to certify that", "has successfully completed", s.courses?.[0]?.title ?? "Foundations of Clinical Psychology"), K("provisional", "For now", "Until the final one is ready. It runs out", "Provisional Certificate", "This is to certify that", "has provisionally completed", s.courses?.[0]?.title ?? "Foundations of Clinical Psychology"), K("recognition", "Special recognition", "For something they did well", "Special Recognition", "This recognises", "for", ""), K("custom", "Own words", "You write every line", "Certificate", "This is presented to", "for", "")],
      badges: b.items.map((x) => ({ id: x.id, name: x.title, about: x.about, auto: x.automatic, given: x.issued, on: x.enabled })),
      signs: s.signatories.map((x) => ({ name: x.name, role: x.role, picture: x.signatureFrom ?? null })),
      emailsLeft: s.emailLeft ?? null,
    };
  },
  async setup() {
    const [t, s] = await Promise.all([get("/admin/certificates/types").then(certTypesFrom), get("/admin/certificates/settings").then(studioSettingsFrom)]);
    return { kinds: t.items.map((k) => ({ id: k.id, type: k.type, name: k.title, about: k.description ?? "", rule: RULE_WORD(k), given: k.issued, on: k.enabled, earned: null })), signs: s.signatories.map((x) => ({ name: x.name, role: x.role, pictureId: x.signatureFrom ?? null, picture: s.signatures.find((g) => g.id === x.signatureFrom)?.url ?? x.signatureFrom ?? null })), emails: { left: Math.max(0, s.email.limit - s.email.sentToday), limit: s.email.limit, waiting: s.email.waiting }, needs: "Cases and sessions of each batch" };
  },
  async letter(id) {
    const [l, r] = await Promise.all([get(`/admin/course-requests/${enc(id)}/letter`).then(readLetter), soft(get("/admin/course-requests").then(readAdmin), null)]);
    const a = [...(r?.waiting ?? []), ...(r?.working ?? []), ...(r?.done ?? [])].find((x) => x.id === id);
    return { id, studentId: a?.userId ?? "", name: l.name, first: l.name.split(" ")[0] ?? l.name, purpose: l.purpose, to: l.addressedTo, neededBy: l.neededBy, about: l.about, hours: null, gaps: null, body: l.body, saved: l.saved, stage: a?.status === "ready" ? "ready" : l.saved ? "print" : "text", dayHours: null };
  },
  async deleteCount(kind, id) {
    const [p, d] = await Promise.all([get(kind === "batch" ? `/admin/removal/batches/${enc(id)}/preview` : `/admin/removal/${enc(id)}/preview`).then(previewFrom), get("/admin/removal").then(removalFrom)]);
    const who = d.people.find((x) => x.id === id);
    const ask = d.requests.find((r) => r.userId === id && r.status === "open");
    return { word: p.word, ended: kind === "batch" ? !!d.batches.find((b) => b.id === id)?.ended : who?.state === "removed", counts: p.counts, stay: p.stay, also: p.staying.map((x) => ({ id: x.id, name: x.name, words: `${x.attendance} attendance marks, ${x.cases} cases` })), asked: ask ? { id: ask.id, reason: ask.reason, day: India(ask.createdAt) ?? todayIn() } : null, certificates: who?.certificates ?? 0 };
  },
  async enquiries() {
    const l = peopleFrom(await getAll("/admin/people", { view: "all", enquiries: 1, limit: 500 }));
    return { items: l.items.map(enquiryOf), emailsLeft: l.allowance?.left ?? null };
  },
  async enquiry(key) {
    const raw = obj(await get(`/admin/people/${enc(key)}`));
    const p = personPageFrom(raw);
    const first = India(strOr(raw.firstEnquiredAt));
    return { ...enquiryOf(p), ...(first ? { firstDay: first } : {}), crmReady: raw.crmReady === true, answers: p.facts.length ? [{ form: "What they told us", items: p.facts.map((f) => [f.label, f.value] as [string, string]) }] : [], history: p.timeline.map((t) => ({ at: t.at, title: t.title, words: t.body })) };
  },

  pause: (ids, on) => (ids.length > 1 ? liveCalls.bulkAccess({ ids, account: on ? "pause" : "resume" }) : on ? adminCalls.lock(ids[0]!) : adminCalls.unlock(ids[0]!)),
  end: (id, reason) => removalCalls.remove(id, reason),
  reopen: (id) => removalCalls.restore(id),
  async loginLinks(ids) {
    let sent = 0;
    let url: string | null = null;
    const left: string[] = [];
    let why: unknown = null;
    for (const id of ids) {
      // The server sends some in a minute. The rest is named, never sent a second time to those who have it.
      if (why instanceof ApiFailure && (why.code === "rate_limited" || why.code === "network")) {
        left.push(id);
        continue;
      }
      try {
        const r = await adminCalls.loginLink(id);
        if (r.sent) sent++;
        else left.push(id);
        url = r.url ?? url;
      } catch (e) {
        why = e;
        left.push(id);
      }
    }
    if (!sent && why) throw why;
    return { sent, left, url };
  },
  allowPhone: (id) => adminCalls.allowPhoneChange(id),
  async detailsRev(id) {
    return studentDetailsFrom(await get(`/admin/students/${enc(id)}/details`)).rev;
  },
  async save(id, w, rev) {
    let note: string | null = null;
    if (w.email) note = (await adminCalls.saveSignIn(id, { email: w.email })).note;
    if (w.roll) note = (await adminCalls.saveSignIn(id, { rollNumber: w.roll })).note;
    if (w.name !== undefined || w.mobile !== undefined || w.city !== undefined || w.study !== undefined || w.work !== undefined) {
      const d = studentDetailsFrom(await get(`/admin/students/${enc(id)}/details`));
      const now = d.values;
      // `rev`: as it stood when he opened the field. Without it, as it stands now: nothing saved in between is lost.
      const seen = rev ?? d.rev;
      await adminCalls.saveStudentDetails(id, { ...now, ...(seen ? { rev: seen } : {}), ...(w.name !== undefined ? { full_name: w.name } : {}), ...(w.mobile !== undefined ? { phone: w.mobile } : {}), ...(w.city !== undefined ? { city: w.city } : {}), ...(w.study !== undefined ? { qualification: w.study } : {}), ...(w.work !== undefined ? { occupation: w.work } : {}) });
    }
    return { note };
  },
  move: missing,
  // The server takes the bare picture, without the "data:" words in front.
  setPhoto: (id, image) => api.put(`/people/${enc(id)}/photo`, { image: image.replace(/^data:[^,]*,/, "") }, { timeoutMs: 60_000 }),
  teamNumber: (id, hidden) => adminCalls.teamNumber(id, hidden),
  askPhoto: (id) => api.post(`/admin/people/${enc(id)}/photo-again`, {}),
  askDetails: missing,
  setNote: missing,
  remind: (ids, about, key) => api.post("/admin/messages", S.remindBody(ids, about), key ? { key } : undefined),
  setOpd: (id, onList, cohortId) => (forget(), api.post("/clinic/admin/opd/list", { cohortId, onList, userIds: [id] } satisfies W.ClinicOpdListBody)),
  async setExtra(id, n, cohortId) {
    const row = (await board(cohortId, true))?.rows.find((r) => r.userId === id);
    const more = n - (row?.cases.extra ?? 0);
    forget();
    if (more > 0) return api.post("/clinic/admin/opd/extras", { cohortId, userId: id, count: more } satisfies W.ClinicExtraBody);
    const t = arr(obj(await get("/clinic/admin/trackers", { cohort: cohortId })).rows).map(obj).find((r) => r.userId === id);
    for (const e of arr(obj(t?.cases).extras).map(obj)) if (strOr(e.id)) await api.del(`/clinic/admin/opd/case-extras/${enc(str(e.id))}`);
    return n > 0 ? api.post("/clinic/admin/opd/extras", { cohortId, userId: id, count: n } satisfies W.ClinicExtraBody) : null;
  },
  setAway: (id, a, cohortId) => (forget(), "remove" in a ? api.del(`/clinic/admin/opd/away-ranges/${enc(a.remove)}`, { query: { cohort: cohortId } }) : a.id ? api.patch(`/clinic/admin/opd/away-ranges/${enc(a.id)}`, { cohortId, from: a.from, to: a.to, reason: a.reason } satisfies W.ClinicOpdAdminAwayRangePatch) : api.post("/clinic/admin/opd/away-ranges", { cohortId, userId: id, from: a.from, to: a.to, status: "approved", reason: a.reason || undefined } satisfies W.ClinicOpdAdminAwayRangeBody)),
  dayOff: (id, row) => dayAct(id, row, "remove"),
  dayBack: missing,
  dayFixed: (id, row, on) => dayAct(id, row, on ? "pin" : "unpin"),
  async dayMove(id, row, date) {
    const { batch } = await home(id);
    const p = batch ? await soft(placeBoard(batch), null) : null;
    if (!batch || !p) return dayAct(id, row, "move", date);
    // A published schedule: the same door as the OPD page, so the plan, the teams and the seats stay right.
    const v = (await clinicOf(id, batch))?.visits.find((x) => x.assignmentId === row);
    if (!v) throw new ApiFailure("not_found", "This day is already gone.", 404);
    const free = p.sessions.filter((s) => s.date === date && s.seats > s.people.length);
    const to = free.find((s) => s.batch === v.batch) ?? free[0];
    if (!to) throw new ApiFailure("conflict", "That day is full now. Pick another one.", 409);
    forget();
    return giveDay(batch, [id], { date, half: to.batch }, { [id]: v.date });
  },
  async freeDays(id) {
    const { b, batch, row } = await home(id);
    const p = batch ? await soft(placeBoard(batch), null) : null;
    const me = p?.people.find((x) => x.userId === id);
    if (p && me) {
      const mine = new Set([...me.days.map((d) => d.date), ...me.away]);
      const open = p.sessions.filter((s) => s.date > todayIn() && s.seats > s.people.length && !mine.has(s.date));
      const fits = open.filter((s) => me.timePref === null || me.timePref === "either" || s.batch === me.timePref);
      return fits.map((s) => ({ date: s.date, half: s.batch, free: s.seats - s.people.length, why: null }));
    }
    const want = row?.shift;
    return (b?.free ?? []).filter((f) => want !== "morning" && want !== "evening" ? true : f.batch === want).map((f) => ({ date: f.date, half: f.batch, free: f.free, why: f.free ? null : "This day is full" }));
  },
  addOffline: (id, b, cohortId) => (forget(), api.post("/clinic/admin/opd/cases", { cohortId, userId: id, cases: Array.from({ length: b.count }, () => ({ date: b.date, remarks: b.remark || undefined })), verified: true, reason: b.by ? `Checked by ${b.by}` : undefined, clientId: newWriteKey() } satisfies W.ClinicOpdOfflineCasesBody)),
  changeCase: (_id, caseId, b) => (forget(), api.patch(`/clinic/admin/opd/cases/${enc(caseId)}`, { ...(b.date ? { date: b.date } : {}), ...(b.name !== undefined ? { label: b.name || null } : {}), ...(b.off !== undefined ? { void: b.off !== null, reason: b.off ?? undefined } : {}) } satisfies W.ClinicOpdCaseCorrectBody)),
  setAccess: (ids, b) => liveCalls.bulkAccess({ ids, ...(b.scope ? { scope: b.scope === "full" ? ("full" as const) : ("lectures_only" as const) } : {}), ...(b.sections ? { sections: b.sections } : {}) }),
  giveLecture: (id, lecture, on) => lectureCalls.giveToPerson(id, [lecture], on),

  editBatch: (id, b) => opsCalls.editCohort(id, { name: b.name, status: b.state === "soon" ? "upcoming" : "active", startsOn: b.starts || null, endsOn: b.ends || null }),
  async makeBatch(b) {
    const r = await opsCalls.createCohort({ name: b.name, startsOn: b.starts || null, status: b.state === "soon" ? "upcoming" : "active" });
    if (b.ends) await soft(opsCalls.editCohort(r.id, { endsOn: b.ends }), { id: r.id });
    return r;
  },
  hideBatch: (id, hidden) => liveCalls.setBatchSeen(id, !hidden),
  endBatch: (id) => removalCalls.endBatch(id),
  reopenBatch: (id) => removalCalls.reopenBatch(id),

  async checkEmails(emails, batchId) {
    const list = safeStudentList(await getAll("/admin/students", { limit: 200 })).items;
    return emails.map((email) => {
      const p = list.find((x) => x.email.toLowerCase() === email.toLowerCase());
      if (!p) return { email, is: "new" as const, words: null };
      if (p.cohorts.some((c) => c.id === batchId)) return { email, is: "here" as const, words: `${p.name} is already in this batch` };
      return { email, is: "elsewhere" as const, words: `${p.name} is already in ${p.cohorts[0]?.name ?? "VIBHA"}. Will be added to this batch too` };
    });
  },
  async add(b) {
    const r = await liveCalls.addStudents({ emails: b.people.map((p) => p.email), cohortId: b.batchId, scope: b.lecturesOnly ? "lectures_only" : "full", sendEmail: b.mail, joinsOn: b.firstDay, opd: b.opd });
    const ok = r.rows.filter((x) => x.outcome !== "failed");
    const mailed = ok.filter((x) => x.mailed).length;
    if (b.enquiry && ok.length) await soft(adminCalls.moveStage(b.enquiry, { stage: "joined" }), { saved: true as const });
    const waits = (x: (typeof ok)[number]) => b.mail && !x.mailed && (x.waiting ?? /it is waiting/i.test(x.reason ?? ""));
    return { added: ok.length, failed: [...ok.filter((x) => x.reason && !waits(x)).map((x) => ({ email: x.email, reason: x.reason!, in: true })), ...r.rows.filter((x) => x.outcome === "failed").map((x) => ({ email: x.email, reason: x.reason ?? "It did not work" })), ...r.invalid.map((email) => ({ email, reason: "This is not an email address" }))], mailed, tomorrow: ok.filter(waits).length, ids: ok.flatMap((x) => (x.id ? [x.id] : [])) };
  },

  answerAsk(id, to, reason) {
    const decision: W.CourseRequestDecision = to === "no" ? "decline" : to === "writing" ? "approve" : to === "asked" ? "take_back" : to;
    return courseEndCalls.decide({ id, decision, ...(reason ? { note: reason } : {}) });
  },
  cancelCertificate: (id, reason) => adminCalls.revoke(id, reason),
  sendAgain: (id) => adminCalls.resend(id),
  async pdf(id, of) {
    if (of === "certificate") return { url: (await adminCalls.certificatePdf(id)).url, name: `${id}.pdf` };
    const f = of === "letter" ? await courseEndCalls.letterFile(id) : await courseEndCalls.studentRecordFile(id);
    return { base64: f.base64, name: f.fileName };
  },
  async whoIsShort(ids) {
    const r = obj(await api.post<unknown>("/admin/certificates/attendance", { userIds: ids }));
    return ids.flatMap((id) => {
      const c = obj(obj(r.cases)[id]);
      return c.needed && num(c.done) < num(c.needed) ? [{ id, name: "", words: `${num(c.done)} of ${num(c.needed)} cases` }] : [];
    });
  },
  async whoEarned(kind) {
    return arr(obj(await get(`/admin/certificates/types/${enc(kind)}/eligible`)).items).map((x) => ({ id: str(obj(x).id), name: str(obj(x).name) })).filter((x) => x.id);
  },
  async give(b) {
    const r = await adminCalls.issue(issue(b), b.replaces);
    return { given: r.issued, failed: r.skipped ? [{ id: "", name: `${r.skipped}`, reason: "could not be given" }] : [] };
  },
  async giveOutsider(b, o) {
    await adminCalls.anyoneIssue({ name: o.name, email: o.email, phone: o.mobile || null, title: b.title, paragraph: b.citation || `${b.connector} ${b.title}`, heading: b.heading, lead: b.lead, issuedOn: b.day, signatureFrom: b.signs[0]?.picture ?? null, emailIt: true });
    return { given: 1, failed: [] };
  },
  async giveBadge(badge, ids) {
    const r = await adminCalls.awardBadge(badge, ids);
    return { given: r.awarded.length, failed: r.skipped.map((x) => ({ id: "", name: x.name, reason: x.reason })) };
  },
  async saveLetter(id, b) {
    if (b.body !== undefined) await courseEndCalls.keepLetter(id, b.body);
    if (b.stage === "ready") await courseEndCalls.decide({ id, decision: "ready" });
    if (b.stage === "text" || b.stage === "hours") await soft(courseEndCalls.decide({ id, decision: "take_back" }), { status: "preparing", step: null, message: "" });
    return liveStudents.letter(id);
  },
  switchKind: (id, on) => adminCalls.enableType(id, on),
  makeKind: missing,
  async draftsFor(kind) {
    const who = await liveStudents.whoEarned(kind);
    return { made: (await adminCalls.makeDrafts(kind, who.map((w) => w.id))).made.length };
  },
  giveEarned: async () => ({ given: (await adminCalls.awardAllBadges()).awarded }),
  async saveSigns(signs) {
    const out: { name: string; role: string; signatureFrom: string | null }[] = [];
    for (const x of signs) {
      let id = x.picture ? (x.pictureId ?? null) : null;
      // A new picture goes up first. It is the one that was not there before.
      if (x.picture?.startsWith("data:")) {
        const had = new Set(studioSettingsFrom(await get("/admin/certificates/settings")).signatures.map((g) => g.id));
        id = (await adminCalls.uploadSignature(x.name, x.picture)).signatures.find((g) => !had.has(g.id))?.id ?? null;
        if (!id) throw new ApiFailure("server_error", "The picture was not saved. Nothing else was changed. Try again.", 500);
      }
      out.push({ name: x.name, role: x.role, signatureFrom: id });
    }
    return adminCalls.saveSignatories(out);
  },

  async deleteForGood(kind, id, typed, also, onLeft) {
    if (kind === "batch") return { warning: (await removalCalls.deleteBatch(id, typed, also, onLeft)).warning ?? null };
    const ask = (await get("/admin/removal").then(removalFrom)).requests.find((r) => r.userId === id && r.status === "open");
    return { warning: (await removalCalls.delete(id, typed, ask?.id ?? null, false)).warning ?? null };
  },
  keepAccount: (requestId, words) => removalCalls.decline(requestId, words),

  async change(key, b) {
    if (b.stage) await adminCalls.moveStage(key, { stage: STAGE_OUT[b.stage], ...(b.callBack !== undefined ? { followUpAt: b.callBack } : {}), ...(b.note ? { note: b.note } : {}) });
    else {
      if (b.callBack !== undefined) await api.post(`/admin/people/${enc(key)}/follow-up`, { date: b.callBack ?? "" });
      if (b.note) await adminCalls.note(key, b.note);
    }
    if (b.touch) await adminCalls.note(key, { call: "Called", whatsapp: "Wrote on WhatsApp", email: "Sent an email" }[b.touch], b.touch);
  },
  crm: (key, b) => api.post(`/admin/people/${enc(key)}/crm`, b),
  addPerson: (b) => api.post<PersonAdded>("/admin/people", b),
  deletePerson: (key) => api.del(`/admin/people/${enc(key)}`),
  addEmail: (key, email) => api.post<AddEmailSaved>(`/admin/people/${enc(key)}/add-email`, { email }),
  async paid(key, b) {
    // The note goes with the payment: one write, so a second try never leaves half of it.
    await adminCalls.markPaid(key, !!b, b?.amount, b?.note);
  },
  async emailMany(keys, subject, text) {
    const r = await adminCalls.contactPeople({ keys, subject, text });
    return { sent: r.sent, tomorrow: r.queued ?? 0 };
  },
};

async function dayAct(id: string, row: string, action: "remove" | "move" | "pin" | "unpin", toDate?: string): Promise<unknown> {
  // The version of the plan must be the newest, or the server refuses.
  forget();
  const { batch, b } = await home(id);
  const c = await clinicOf(id, batch);
  const v = c?.visits.find((x) => x.assignmentId === row);
  if (!batch || !b || !v) throw new ApiFailure("not_found", "This day is already gone.", 404);
  const body = { cohortId: batch, action, userId: id, date: v.date, batch: v.batch, version: num((b as unknown as { version?: unknown }).version ?? obj(b.rules).version), ...(toDate ? { toDate, toBatch: v.batch } : {}) } satisfies W.ClinicOpdDayActionBody;
  forget();
  return api.post("/clinic/admin/opd/days", body);
}
export { messageOf, runningFirst };
