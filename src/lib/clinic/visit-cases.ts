import "server-only";
import { z } from "zod";
import type { ClinicCaseFile, ClinicPaperDecision, ClinicAdminVisitCase, ClinicAdminVisitCases, ClinicMyVisitCases, ClinicOpdPaperUpload, ClinicOpdSessionLine, ClinicBatch, ClinicSessionVisit, ClinicVisit, ClinicVisitCase, ClinicVisitDecideResult } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { notifyClinic } from "@/lib/notify/clinic";
import { adminCohort, assertSandbox, chunk, cohortStudents, loadBundle, loadSettings, must, myVisits, studentCohort, todayOf, type Bundle, type Db } from "./data";
import { markOpdDirty } from "./engine/guard";
import { giveBackDays, keepMemory, keptLine, readMemory, rememberDays, type DayMemory, type KeptDay } from "./opd-day-memory";
import { dropUnusedSession, ensureOpdSession } from "./opd-sessions";
import { finishUpload, seeFile, startUpload, uploadIdSchema, type SeenFile } from "./papers/docs";
import { earlierOf, paperDecisions } from "./papers/decisions";
import {
  DEFAULT_PAPER_RULES,
  PAPERS_NOT_READY,
  applyRecordSync,
  assertCohortOpen,
  blockedText,
  isBeingRead,
  loadRecordSync,
  needStep,
  paperRules,
  planRecordSync,
  requireStaff,
  softAll,
  type CasePaperRow,
  type CaseRecordRow,
  type Staff,
} from "./papers/records";
import { addStep, claimOn, noCaseOn, noCasesOf, noCasesOn, type NoCase } from "./no-case-read";
import { paperChecks } from "./papers/look-inside";
import { sameFiles, withSame } from "./papers/same-file";
import type { PaperStore } from "./papers/storage";
import { withDaysLock } from "./schedule-lock";
import { timesOf } from "./teams";
import { addDays, instant } from "./time";
import { sessionTimes, trackingOf } from "./tracking";
import { toSession } from "./timetable";
import type { AssignmentRow, AttendanceRow, SessionRow } from "./types";

/**
 * One OPD day, one count, one PDF FOR EACH CASE (owner, 25 Dec 2026: several cases in one PDF
 * cannot be followed). They are still sent together, once, and decided together.
 *
 *   student  writes how many cases they took and adds one PDF for each (startVisitUpload with the
 *            case's number, the file goes to storage, then sendVisit with all of them). Nothing counts yet.
 *   admin    Accept, in one tap: the cases count (the day's case log) AND the student is present
 *            that day with check-in and check-out (the planned times where no real ones exist).
 *            Send back, with a reason: the student fixes it and sends again.
 *            Take back: both are undone.
 *
 * No new tables: the count is the day's case records (clinic_case_records, slots 1..n), the PDF of
 * case n is the paper of slot n (clinic_case_papers), "accepted" is those papers approved with the
 * case log written. What Accept changed is kept on a history row, so Take back undoes exactly that.
 * Attendance an admin set by hand is never overwritten, and a check-in already there stays.
 */

type Res<T> = { data: T | null; error: { code?: string; message?: string } | null };
export type Notify = (input: { userIds: readonly string[]; title: string; text: string; sentBy: string | null; link?: string }) => Promise<number>;

export const MAX_CASES = 20;
export const visitUploadSchema = z.object({ clientId: uploadIdSchema, bytes: z.number().int().min(1).max(20 * 1024 * 1024), name: z.string().trim().max(200).optional(), caseNo: z.number().int().min(1).max(MAX_CASES).optional() }).strict();
/** `paperIds`: the PDF of case 1, case 2 and so on. `paperId` alone comes from app versions made for one PDF a day: fine for one case. */
export const visitSendSchema = z.object({ paperId: z.string().uuid().optional(), paperIds: z.array(z.string().uuid()).min(1).max(MAX_CASES).optional(), cases: z.number().int().min(1).max(MAX_CASES), detailsRemoved: z.literal(true), falseAlarm: z.literal(true).optional() }).strict();
export const visitDecideSchema = z.object({ decision: z.enum(["accept", "send_back", "take_back", "absent", "ask_again"]), note: z.string().trim().max(500).optional(), cases: z.number().int().min(0).max(60).optional(), present: z.literal(true).optional(), wrong: z.array(z.string().uuid()).min(1).max(MAX_CASES).optional(), papers: z.array(z.string().uuid()).max(MAX_CASES).optional() }).strict();

const SENT: readonly CasePaperRow["status"][] = ["submitted", "under_review", "approved", "changes_requested", "rejected"];
const ACCEPTED = "visit_accepted";
const SHOWN = "visit_number_shown";
const SHOWN_MS = 30 * 60_000;
export const fmtDay = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
export const casesWord = (n: number) => `${n} ${n === 1 ? "case" : "cases"}`;

/* ------------------------------------------------------------ views */

type Sent = { records: CaseRecordRow[]; paper: CasePaperRow | null; /** The PDFs of the day, case 1 first. */ files: CasePaperRow[]; /** Every paper of the day ever, also the ones that were replaced. */ every: string[] };

/** The case records of OPD days and the newest PDF of each day, by assignment id. Null before the papers step. */
async function sentByDay(db: Db, cohortId: string, userId?: string): Promise<Map<string, Sent> | null> {
  const own = <Q extends { eq: (c: string, v: string) => Q }>(q: Q): Q => (userId ? q.eq("user_id", userId) : q);
  const records = await softAll<CaseRecordRow>(() => own(db.from("clinic_case_records").select("*").eq("cohort_id", cohortId).eq("source", "opd")).order("id"));
  const papers = records && (await softAll<CasePaperRow>(() => own(db.from("clinic_case_papers").select("*").eq("cohort_id", cohortId)).order("id")));
  return records && papers ? byDay(records, papers) : null;
}

/** The same, for these OPD days only. */
async function sentOn(db: Db, assignmentIds: readonly string[]): Promise<Map<string, Sent> | null> {
  if (!assignmentIds.length) return new Map();
  const records = await softAll<CaseRecordRow>(() => db.from("clinic_case_records").select("*").in("assignment_id", [...assignmentIds]).order("id"));
  if (!records) return null;
  const papers: CasePaperRow[] = [];
  for (const ids of chunk(records.map((r) => r.id))) {
    const part = await softAll<CasePaperRow>(() => db.from("clinic_case_papers").select("*").in("case_id", ids).order("id"));
    if (!part) return null;
    papers.push(...part);
  }
  return byDay(records, papers);
}

function byDay(records: readonly CaseRecordRow[], papers: readonly CasePaperRow[]): Map<string, Sent> {
  const dayOf = new Map(records.map((r) => [r.id, r.assignment_id]));
  const out = new Map<string, Sent>();
  for (const r of records) if (r.assignment_id && r.completion !== "void") (out.get(r.assignment_id) ?? out.set(r.assignment_id, { records: [], paper: null, files: [], every: [] }).get(r.assignment_id)!).records.push(r);
  for (const p of papers) {
    const day = out.get(dayOf.get(p.case_id) ?? "");
    day?.every.push(p.id);
    if (day && SENT.includes(p.status)) day.files.push(p);
  }
  for (const day of out.values()) {
    day.records = handedIn(day.records, papers);
    const no = new Map(day.records.map((r) => [r.id, r.slot ?? 99]));
    day.files.sort((x, y) => (no.get(x.case_id) ?? 99) - (no.get(y.case_id) ?? 99));
    // The newest leads the day; sent together, that is case 1.
    day.paper = [...day.files].filter((p) => p.kind === "case").sort((x, y) => String(y.uploaded_at ?? "").localeCompare(String(x.uploaded_at ?? "")))[0] ?? null;
  }
  return out;
}

/**
 * The cases of a day that were really handed in. A student who had sent two and then began to add a third (the app
 * closed, the internet went) leaves a third case with an upload that never finished: it is not one of the cases the
 * admin sees or accepts. A number sent on its own by an older app (`paper_due_on`) and a day of one PDF for several
 * cases stay as they are.
 */
function handedIn(records: readonly CaseRecordRow[], papers: readonly Pick<CasePaperRow, "case_id" | "status" | "kind">[]): CaseRecordRow[] {
  const live = records.filter((r) => r.completion !== "void");
  const ids = new Set(live.map((r) => r.id));
  const of = new Map<string, boolean>();
  for (const p of papers) if (ids.has(p.case_id) && p.kind === "case") of.set(p.case_id, (of.get(p.case_id) ?? false) || !["uploading", "abandoned"].includes(p.status));
  if (![...of.values()].some(Boolean)) return live;
  return live.filter((r) => r.paper_due_on !== null || of.get(r.id) !== false);
}

/** The reason in one line, for screens that show one for the day: "Case 2: Page 2 is missing" when only some PDFs are wrong. */
function dayNote(files: readonly Pick<ClinicCaseFile, "caseNo" | "note">[]): string | null {
  const said = files.filter((f) => f.note);
  if (!said.length) return null;
  if (said.length === files.length && new Set(said.map((f) => f.note)).size === 1) return said[0]!.note!;
  const by = new Map<string, (number | null)[]>();
  for (const f of said) by.set(f.note!, [...(by.get(f.note!) ?? []), f.caseNo ?? null]);
  return [...by].map(([note, nos]) => `${nos.length > 1 ? "Cases" : "Case"} ${nos.map((n) => n ?? "?").join(", ").replace(/, ([^,]*)$/, " and $1")}: ${note}`).join(" ");
}

type Decisions = Map<string, ClinicPaperDecision[]>;
function visitView(v: ClinicVisit, sent: Sent | undefined, today: string, now: number, graceDays?: number, decisions?: Decisions, claims?: ReadonlyMap<string, NoCase>): ClinicVisitCase {
  const p = sent?.paper ?? null;
  const counted = Boolean(v.log && !v.log.absent);
  // A PDF of that day, or a count the admin wrote since, takes the place of "I got no case".
  const claim = p ? undefined : claimOn(claims, { id: v.assignmentId, date: v.date });
  if (claim && (claim.state === "accepted" ? counted && v.log!.cases === 0 : !counted)) return noCaseView(v, claim, today, now, graceDays, decisions, sent);
  const files = filesOf(sent);
  const state: ClinicVisitCase["state"] = counted && (!p || p.status === "approved") ? "accepted" : !p ? "to_send" : p.status === "approved" ? "accepted" : p.status === "changes_requested" || p.status === "rejected" ? "sent_back" : "waiting";
  return {
    assignmentId: v.assignmentId,
    date: v.date,
    batch: v.batch,
    start: v.start,
    end: v.end,
    state,
    cases: counted ? v.log!.cases : p ? (sent?.records.length ?? null) : null,
    paperId: p?.id ?? null,
    fileName: p?.original_name ?? null,
    sentAt: p?.uploaded_at ?? null,
    note: state === "sent_back" ? dayNote(files) : null,
    files,
    ...(decisions ? { earlier: earlierOf(decisions, [...(sent?.every ?? []), v.assignmentId], state === "accepted" || state === "sent_back" ? state : null) } : {}),
    ...(graceDays === undefined ? {} : { lastDate: addDays(v.date, graceDays) }),
    ...((state === "to_send" || state === "sent_back") && mayBeEmpty(v, today, now) ? { canNoCase: true as const } : {}),
    canSend: v.date <= today && v.state !== "on_leave" && (state === "to_send" || state === "sent_back" || (state === "waiting" && !sent?.files.some((f) => isBeingRead(f, now)))),
  };
}

/** A day "I didn't get a case" can be sent for: it has begun, no leave, not absent or cancelled, and not counted (no-case.ts says no in words). */
const mayBeEmpty = (v: ClinicVisit, today: string, now: number): boolean => !v.log && !v.cancelled && (v.state === "due" || (v.state === "today" && (!v.start || now >= instant(v.date, v.start)))) && v.date <= today;

/** "I got no case" on the lists of the day's cases: no PDF, 0 cases, and the same four states. */
function noCaseView(v: ClinicVisit, c: NoCase, today: string, now: number, graceDays: number | undefined, decisions: Decisions | undefined, sent: Sent | undefined): ClinicVisitCase {
  const state: ClinicVisitCase["state"] = c.state === "accepted" ? "accepted" : c.state === "back" ? "sent_back" : "waiting";
  return {
    assignmentId: v.assignmentId,
    date: v.date,
    batch: v.batch,
    start: v.start,
    end: v.end,
    state,
    cases: 0,
    paperId: null,
    fileName: null,
    sentAt: c.sentAt,
    note: c.backNote,
    files: [],
    noCase: { note: c.note },
    ...(state === "sent_back" && mayBeEmpty(v, today, now) ? { canNoCase: true as const } : {}),
    ...(decisions ? { earlier: earlierOf(decisions, [...(sent?.every ?? []), v.assignmentId], state === "waiting" ? null : state) } : {}),
    ...(graceDays === undefined ? {} : { lastDate: addDays(v.date, graceDays) }),
    // A case PDF may still come: it takes the place of this.
    canSend: v.date <= today && v.state !== "on_leave" && state !== "accepted",
  };
}

/**
 * For the admin it is answered through the same door as a PDF, so it needs something in the place of one: the id of the
 * OPD day (decideVisit knows it). Older apps then show it as the day's paper, and opening it answers a page with the words.
 */
const forAdmin = <T extends ClinicVisitCase>(v: T): T => (v.noCase ? { ...v, paperId: v.assignmentId, fileName: "Went, got no case" } : v);

/** Of these OPD days, the ones whose PDF the admin really sent back, with the reason. (A day can also still wait for a PDF an older app never sent.) */
export async function sentBackNotes(db: Db, userId: string, assignmentIds: readonly string[]): Promise<Map<string, string | null>> {
  const out = new Map<string, string | null>();
  for (const c of (await noCasesOn(db, assignmentIds)).values()) if (c.state === "back") out.set(c.assignmentId, c.backNote);
  const records = must((await db.from("clinic_case_records").select("id, assignment_id, slot").eq("user_id", userId).in("assignment_id", [...assignmentIds])) as Res<{ id: string; assignment_id: string; slot?: number | null }[]>, []);
  if (!records.length) return out;
  const day = new Map(records.map((r) => [r.id, r]));
  const files = new Map<string, Pick<ClinicCaseFile, "caseNo" | "note">[]>();
  const papers = must((await db.from("clinic_case_papers").select("case_id, review_note, uploaded_at").eq("user_id", userId).in("case_id", [...day.keys()]).in("status", ["changes_requested", "rejected"]).order("uploaded_at")) as Res<{ case_id: string; review_note: string | null }[]>, []);
  for (const p of papers) {
    const r = day.get(p.case_id)!;
    files.set(r.assignment_id, [...(files.get(r.assignment_id) ?? []), { caseNo: r.slot ?? null, note: p.review_note }]);
  }
  for (const [a, list] of files) out.set(a, dayNote(list));
  return out;
}

function filesOf(s: Sent | undefined): ClinicCaseFile[] {
  const no = new Map((s?.records ?? []).map((r) => [r.id, r.slot]));
  const files = s?.files ?? [];
  const isBack = (f: CasePaperRow) => f.status === "changes_requested" || f.status === "rejected";
  // A reason on some of them: the others were fine. No reason at all (an older decision): all of them.
  const some = files.some((f) => isBack(f) && f.review_note);
  return files.map((f) => ({ paperId: f.id, name: f.original_name ?? null, caseNo: no.get(f.case_id) ?? null, ...(isBack(f) ? { fix: !some || Boolean(f.review_note), note: f.review_note ?? null } : {}) }));
}

/** "The same file as on 3 December" for the files of one OPD day, with the case when there are several. */
function dayMark(files: readonly ClinicCaseFile[], same: Map<string, string>): string | undefined {
  return files.flatMap((f) => (same.has(f.paperId) ? [files.length > 1 && f.caseNo ? `Case ${f.caseNo}: ${same.get(f.paperId)!.replace(/^T/, "t")}` : same.get(f.paperId)!] : [])).join(". ") || undefined;
}

/** What each student of one OPD session sent for it, by user id. Null before the papers step. `b` holds the session's students, days and logs. */
export async function sessionVisits(db: Db, b: Bundle, date: string, batch: ClinicBatch, now: number): Promise<Map<string, ClinicSessionVisit> | null> {
  const days = b.assignments.filter((a) => a.date === date && a.batch === batch);
  const [sent, claims] = await Promise.all([sentOn(db, days.map((a) => a.id)), noCasesOn(db, days.map((a) => a.id))]);
  if (!sent) return null;
  const today = todayOf(now);
  const out = new Map<string, ClinicSessionVisit>();
  for (const a of days) {
    const v = myVisits(b, a.user_id, today).find((x) => x.assignmentId === a.id);
    if (!v) continue;
    const { state, cases, paperId, sentAt, note, noCase } = forAdmin(visitView(v, sent.get(a.id), today, now, undefined, undefined, claims));
    out.set(a.user_id, { state, cases, paperId, sentAt, note, files: noCase ? [] : filesOf(sent.get(a.id)), ...(noCase ? { noCase } : {}) });
  }
  const same = await sameFiles(db, [...out.values()].flatMap((v) => v.files.map((f) => f.paperId)));
  for (const v of out.values()) {
    const mark = dayMark(v.files, same);
    if (mark) v.same = mark;
  }
  return out;
}

/** GET /clinic/opd/visits: my OPD days up to today, newest first, with what I sent for each. */
export async function myVisitCases(db: Db, userId: string, cohort: string | null, now: number): Promise<ClinicMyVisitCases> {
  const c = await studentCohort(db, userId, cohort);
  if (!c) return { v: 1, ready: true, cohortId: null, maxBytes: DEFAULT_PAPER_RULES.maxBytes, visits: [] };
  const today = todayOf(now);
  const rules = await paperRules(db, c.cohortId);
  const sent = await sentByDay(db, c.cohortId, userId);
  if (!sent) return { v: 1, ready: false, cohortId: c.cohortId, maxBytes: rules.maxBytes, visits: [] };
  const b = await loadBundle(db, c.cohortId, userId, { now });
  const [decisions, claims] = await Promise.all([paperDecisions(db, c.cohortId, userId), noCasesOf(db, [c.cohortId], userId)]);
  const visits = myVisits(b, userId, today)
    .filter((v) => v.date <= today && (v.state !== "on_leave" || sent.get(v.assignmentId)?.paper))
    .map((v) => visitView(v, sent.get(v.assignmentId), today, now, rules.graceDays, decisions, claims))
    .reverse();
  return { v: 1, ready: true, cohortId: c.cohortId, maxBytes: rules.maxBytes, visits };
}

/* ---------------------------------------------------------- student */

export async function myDay(db: Db, userId: string, assignmentId: string, now: number, early = "Send your cases on the OPD day or after it."): Promise<AssignmentRow> {
  const a = must(await db.from("clinic_opd_assignments").select("*").eq("id", assignmentId).eq("user_id", userId).eq("state", "published").maybeSingle(), null as AssignmentRow | null);
  if (!a) throw new ApiFail("not_found", "That OPD day was not found. Reload the page.");
  if (a.date > todayOf(now)) throw new ApiFail("bad_request", early);
  await assertCohortOpen(db, a.cohort_id, true);
  return a;
}

export async function syncOf(db: Db, assignmentId: string) {
  const sync = await loadRecordSync(db, assignmentId);
  if (!sync) throw new ApiFail("unavailable", PAPERS_NOT_READY);
  return sync;
}

/** The day's records match the count. The papers come with the count, so none is due on its own. */
export async function setCount(db: Db, a: AssignmentRow, n: number, actor: string, now: number, keep?: readonly string[]): Promise<void> {
  const sync = await syncOf(db, a.id);
  if (keep) sync.papered = await stillPapered(db, sync, keep, now);
  const plan = planRecordSync(sync.records, sync.papered, n);
  if (plan.blocked.length) throw new ApiFail("conflict", blockedText(plan.blocked.length, "student"));
  await applyRecordSync(db, plan, { cohortId: a.cohort_id, userId: a.user_id, assignmentId: a.id, logId: null, date: a.date, dueOn: null, actor }, now);
}

/**
 * The cases whose paper still holds them when the day is sent again with these PDFs (`keep`):
 * they take the place of earlier ones nobody accepted, so those no longer stop a lower number.
 */
async function stillPapered(db: Db, sync: { records: CaseRecordRow[]; papered: ReadonlySet<string> }, keep: readonly string[], now: number): Promise<Set<string>> {
  if (!sync.papered.size) return new Set();
  const all = needStep((await db.from("clinic_case_papers").select("*").in("case_id", [...sync.papered])) as Res<CasePaperRow[]>, []);
  const replaced = ["submitted", "changes_requested", "rejected", "superseded", "uploading"];
  return new Set(all.filter((p) => keep.includes(p.id) || p.kind !== "case" || !(replaced.includes(p.status) || (p.status === "under_review" && !isBeingRead(p, now)))).map((p) => p.case_id));
}

/** What the student sent in place of PDFs, if anything. Refused once the admin accepted the day with 0 cases. */
async function notAcceptedEmpty(db: Db, assignmentId: string): Promise<NoCase | null> {
  const c = await noCaseOn(db, assignmentId);
  if (c?.state !== "accepted") return c;
  const log = must(await db.from("clinic_case_logs").select("*").eq("assignment_id", assignmentId).maybeSingle(), null as { cases: number; absent: boolean } | null);
  if (log && !log.absent && log.cases === 0) throw new ApiFail("conflict", ACCEPTED_DAY);
  return c;
}

const ACCEPTED_DAY = "The admin already accepted this day.";
const ONE_EACH = "Send one PDF for each case. Open vibhapsychology.com, or update the app.";

/** POST /clinic/opd/visits/:assignmentId/upload: a private place for the PDF of one case (`caseNo`, else the first). The same clientId again gives the same place. */
export async function startVisitUpload(db: Db, store: PaperStore, userId: string, assignmentId: string, body: z.infer<typeof visitUploadSchema>, now: number): Promise<ClinicOpdPaperUpload> {
  const a = await myDay(db, userId, assignmentId, now);
  await notAcceptedEmpty(db, a.id);
  const { caseNo = 1, ...file } = body;
  const find = async () => {
    const { records } = await syncOf(db, a.id);
    return { records, slot: records.find((r) => r.slot === caseNo && r.completion !== "void") };
  };
  let { records, slot } = await find();
  if (!slot) {
    // A case more than before: never on a day that is decided or open on the admin's screen.
    const sent = await dayPapers(db, records);
    if (sent.some((p) => p.status === "approved")) throw new ApiFail("conflict", ACCEPTED_DAY);
    if (sent.some((p) => isBeingRead(p, now))) throw new ApiFail("conflict", LOOKING);
    const log = must(await db.from("clinic_case_logs").select("*").eq("assignment_id", a.id).maybeSingle(), null as { cases: number; absent: boolean; source?: string | null } | null);
    const fixed = log && !log.absent && caseNo > log.cases ? await fixedCount(db, log, records) : null;
    if (fixed) throw new ApiFail("conflict", fixed);
    await setCount(db, a, Math.max(caseNo, records.filter((r) => r.completion !== "void").length), userId, now);
    ({ records, slot } = await find());
  }
  if (!slot) throw new ApiFail("conflict", "The admin closed this day's cases. Ask the admin.");
  try {
    return await startUpload(db, store, userId, slot.id, { kind: "case", ...file }, now);
  } catch (e) {
    if (e instanceof ApiFail && e.message === "This paper is already approved.") throw new ApiFail("conflict", ACCEPTED_DAY);
    if (e instanceof ApiFail && e.message.startsWith("This paper is being reviewed")) throw new ApiFail("conflict", READING);
    throw e;
  }
}

/** POST /clinic/opd/visits/:assignmentId/send: the count and one uploaded PDF for each case, together. All or none: every file is looked at before the first is handed in. Sending the same again is safe. */
export async function sendVisit(db: Db, store: PaperStore, userId: string, assignmentId: string, body: z.infer<typeof visitSendSchema>, now: number): Promise<ClinicVisitCase> {
  const a = await myDay(db, userId, assignmentId, now);
  const claim = await notAcceptedEmpty(db, a.id);
  const ids = body.paperIds ?? (body.paperId ? [body.paperId] : []);
  if (ids.length !== body.cases || new Set(ids).size !== ids.length) throw new ApiFail("bad_request", body.paperIds ? "Add one PDF for each case." : ONE_EACH);
  const sync = await syncOf(db, a.id);
  const found = needStep((await db.from("clinic_case_papers").select("*").eq("user_id", userId).in("id", ids)) as Res<CasePaperRow[]>, []);
  const slotOf = new Map(sync.records.map((r) => [r.id, r.slot]));
  const papers = ids.map((id, i) => {
    const p = found.find((x) => x.id === id);
    if (!p || slotOf.get(p.case_id) !== i + 1) throw new ApiFail("not_found", "That upload was not found. Pick the PDF again.");
    // `expired`: it never finished in a day and was cleaned up, so the phone may simply send the file again.
    if (p.status === "superseded" || p.status === "abandoned") throw new ApiFail("conflict", "This day changed. Reload the page, then send again.", p.status === "abandoned" && !p.uploaded_at ? { expired: true } : undefined);
    return { ...p };
  });
  const sent = await dayPapers(db, sync.records);
  if (!papers.every((p) => p.status === "approved")) {
    if (sent.some((p) => p.status === "approved")) throw new ApiFail("conflict", ACCEPTED_DAY);
    // The admin has it open: the number on their screen must stay the number that is sent.
    const now_ = sync.records.filter((r) => r.completion !== "void").length;
    if (sent.some((p) => isBeingRead(p, now)) && body.cases !== now_) throw new ApiFail("conflict", LOOKING);
    const wasBack = sent.some((p) => p.status === "changes_requested" || p.status === "rejected");
    const fresh = papers.filter((p) => p.status === "uploading");
    // He reads one of the day's PDFs: another one must not be exchanged behind his back and be accepted unread.
    if (sent.some((p) => isBeingRead(p, now)) && fresh.some((f) => sent.some((x) => x.case_id === f.case_id))) throw new ApiFail("conflict", READING);
    if (wasBack && !fresh.length && body.cases === now_) throw new ApiFail("bad_request", "The admin sent this back. Change the PDF that needs fixing, then send again.");
    // A reason goes only with a new PDF for that very case, never because another case got one.
    const old = wasBack ? await stillToFix(db, sent, papers) : undefined;
    if (old) throw new ApiFail("bad_request", `Case ${slotOf.get(old.case_id)} still needs a new PDF. Change it, then send again.`, { caseNo: slotOf.get(old.case_id) });
    const blocked = planRecordSync(sync.records, await stillPapered(db, sync, ids, now), body.cases).blocked;
    if (blocked.length) throw new ApiFail("conflict", blockedText(blocked.length, "student"));

    const seen = new Map<string, SeenFile>();
    for (const [i, p] of papers.entries()) {
      if (p.status === "uploading") {
        try {
          seen.set(p.id, await seeFile(db, store, userId, p, now));
        } catch (e) {
          if (e instanceof ApiFail && papers.length > 1) throw new ApiFail(e.code, `Case ${i + 1}: ${e.message}`, { ...e.details, caseNo: i + 1 });
          throw e;
        }
      }
    }
    for (const p of fresh) await finishUpload(db, store, userId, p.id, now, seen.get(p.id));
    const at = new Date(now).toISOString();
    // The ones that were fine wait again with the fixed one.
    const kept = papers.filter((p) => ["changes_requested", "rejected"].includes(p.status) || (fresh.length > 0 && p.status === "under_review" && !isBeingRead(p, now))).map((p) => p.id);
    if (kept.length) needStep(await db.from("clinic_case_papers").update({ status: "submitted", reviewer_id: null, reviewed_at: null, review_note: null, updated_at: at }).in("id", kept), null);
    const older = (await dayPapers(db, sync.records)).filter((x) => !ids.includes(x.id) && (["submitted", "changes_requested", "rejected"].includes(x.status) || (x.status === "under_review" && !isBeingRead(x, now))));
    if (older.length) needStep(await db.from("clinic_case_papers").update({ status: "superseded", updated_at: at }).in("id", older.map((x) => x.id)), null);
    await setCount(db, a, body.cases, userId, now, ids);
    await keepAccepted(db, a, userId, now);
    // The PDFs take the place of "I got no case".
    if (claim && claim.state !== "gone") await addStep(db, claim, "no_case_gone", userId, {}, now);
  }
  const mine = await myVisitCases(db, userId, a.cohort_id, now);
  return mine.visits.find((v) => v.assignmentId === a.id)!;
}

/**
 * After Send back: the first of these PDFs that is still the old one though the reason is about it. A reason for the
 * day as a whole (no case was ticked) does not say which PDF is meant, so there any change will do.
 */
async function stillToFix(db: Db, sent: readonly CasePaperRow[], papers: readonly CasePaperRow[]): Promise<CasePaperRow | undefined> {
  const back = sent.filter((p) => p.status === "changes_requested" || p.status === "rejected");
  const old = papers.find((p) => p.review_note && back.some((x) => x.id === p.id));
  if (!old || back.some((p) => !p.review_note)) return old;
  const r = (await db.from("clinic_opd_events").select("id, facts, created_at").in("entity_id", back.map((p) => p.id)).eq("action", "visit_sent_back").order("created_at", { ascending: false }).limit(1)) as Res<{ facts: { each?: boolean } | null }[]>;
  return r.data?.[0]?.facts?.each ? old : undefined;
}

const READING = "The admin is looking at your PDF now. Wait for the result.";
const LOOKING = "The admin is looking at your PDF now, so the number of cases cannot change. Wait for the result.";

async function casePapers(db: Db, records: readonly Pick<CaseRecordRow, "id">[]): Promise<CasePaperRow[]> {
  return records.length ? needStep((await db.from("clinic_case_papers").select("*").in("case_id", records.map((r) => r.id)).eq("kind", "case")) as Res<CasePaperRow[]>, []) : [];
}

/** The cases of a day as they were handed in, and the ones whose upload never finished. */
export async function dayCases(db: Db, assignmentId: string): Promise<{ in: CaseRecordRow[]; unfinished: CaseRecordRow[] }> {
  const live = (await syncOf(db, assignmentId)).records.filter((r) => r.completion !== "void");
  const is = handedIn(live, await casePapers(db, live));
  return { in: is, unfinished: live.filter((r) => !is.includes(r)) };
}

/** The case PDFs of a day that arrived, newest first. */
export async function dayPapers(db: Db, records: readonly Pick<CaseRecordRow, "id">[]): Promise<CasePaperRow[]> {
  const all = await casePapers(db, records);
  return all.filter((p) => SENT.includes(p.status)).map((p) => ({ ...p })).sort((x, y) => String(y.uploaded_at ?? "").localeCompare(String(x.uploaded_at ?? "")));
}

/**
 * Why a counted day cannot be changed by the student: the admin accepted a PDF of it, or set the
 * number by hand. Null for a day counted before the PDF rule that nobody accepted.
 */
export async function fixedCount(db: Db, log: { cases: number; source?: string | null }, records: readonly Pick<CaseRecordRow, "id">[]): Promise<string | null> {
  if ((await dayPapers(db, records)).some((p) => p.status === "approved")) return `The admin already accepted this day with ${casesWord(log.cases)}. Ask the admin to change it.`;
  return log.source === "admin" ? `The admin set this day to ${casesWord(log.cases)}. Ask the admin to change it.` : null;
}

/**
 * After the student wrote a number. An accepted day (also when that happened in the same moment)
 * keeps what was accepted, and the student is told. A count nobody accepted goes: the new number is
 * the student's claim and waits for the admin. True when such an old count was taken off.
 */
export async function keepAccepted(db: Db, a: AssignmentRow, userId: string, now: number, again = true): Promise<boolean> {
  const log = must(await db.from("clinic_case_logs").select("*").eq("assignment_id", a.id).maybeSingle(), null as { id: string; cases: number; absent: boolean; source?: string | null; updated_at?: string } | null);
  if (!log || log.absent) return false;
  const sync = await syncOf(db, a.id);
  const is = sync.records.filter((r) => r.completion !== "void").length;
  if (is === log.cases) return false;
  const fixed = await fixedCount(db, log, sync.records);
  if (!fixed) {
    // Only the count that was read: one the admin writes in this moment is never taken off.
    const q = db.from("clinic_case_logs").delete().eq("id", log.id).eq("cases", log.cases);
    if (must(await (log.updated_at ? q.eq("updated_at", log.updated_at) : q).select("id"), [] as { id: string }[]).length) {
      await keepMemory(db, { cohortId: a.cohort_id, userId: a.user_id, entity: "student", entityId: a.id, action: "visit_count_changed", actor: userId, facts: { cases: is, before: log.cases } }, now).catch(() => undefined);
      await markOpdDirty(db, a.cohort_id, "case_log", now);
      return true;
    }
    if (!again) throw new ApiFail("conflict", "This day just changed. Reload and try again.");
    return keepAccepted(db, a, userId, now, false);
  }
  const back = planRecordSync(sync.records, sync.papered, log.cases);
  await applyRecordSync(db, back, { cohortId: a.cohort_id, userId: a.user_id, assignmentId: a.id, logId: null, date: a.date, dueOn: null, actor: userId }, now);
  throw new ApiFail("conflict", fixed);
}

/**
 * The number of cases from an app version that sends it on its own (POST /clinic/opd/logs). It waits
 * for the admin like every other day: nothing counts yet. A day already accepted is never changed.
 * Null before the case papers step (there is nothing to wait on then).
 */
export async function waitWithCount(db: Db, a: AssignmentRow, cases: number, dueOn: string | null, now: number): Promise<string[] | null> {
  const sync = await loadRecordSync(db, a.id);
  if (!sync) return null;
  const have = sync.records.filter((r) => r.completion !== "void").length;
  if (have !== cases && (await dayPapers(db, sync.records)).some((p) => isBeingRead(p, now))) throw new ApiFail("conflict", LOOKING);
  const plan = planRecordSync(sync.records, sync.papered, cases);
  if (plan.blocked.length) throw new ApiFail("conflict", blockedText(plan.blocked.length, "student"));
  const ids = await applyRecordSync(db, plan, { cohortId: a.cohort_id, userId: a.user_id, assignmentId: a.id, logId: null, date: a.date, dueOn, actor: a.user_id }, now);
  // The old count is off and the PDF still has to come: the day is asked for, never read as missed.
  if ((await keepAccepted(db, a, a.user_id, now)) && ids.length) must(await db.from("clinic_case_records").update({ paper_due_on: dueOn ?? a.date }).in("id", ids).is("paper_due_on", null), null);
  return ids;
}

/* ------------------------------------------------------------ admin */

function attendanceOf(b: Bundle, userId: string, v: Pick<ClinicVisit, "sessionId">): ClinicAdminVisitCase["attendance"] {
  const att = v.sessionId ? b.att.find((x) => x.session_id === v.sessionId && x.user_id === userId) : undefined;
  return !att ? "none" : att.in_at ? "present" : "absent";
}

/** GET /clinic/admin/opd/visits: every case PDF of a cohort, waiting first. `earlier` false: without the decisions before (Today does not show them). */
export async function adminVisitCases(db: Db, who: Staff, cohort: string | null, now: number, { earlier = true }: { earlier?: boolean } = {}): Promise<ClinicAdminVisitCases> {
  const { cohorts, cohortId } = await adminCohort(db, cohort);
  const empty = { v: 1 as const, cohorts, cohortId, waiting: [], sentBack: [], accepted: [], notSent: [] };
  if (!cohortId) return { ...empty, ready: true };
  await requireStaff(db, who, "opd.papers.review", cohortId);
  const sent = await sentByDay(db, cohortId);
  if (!sent) return { ...empty, ready: false };
  const today = todayOf(now);
  const b = await loadBundle(db, cohortId, undefined, { now });
  // Today needs only what waits, and the batch is read with that. The papers page also shows the accepted ones.
  const [decisions, claims] = earlier ? await Promise.all([paperDecisions(db, cohortId), noCasesOf(db, [cohortId])]) : [undefined, b.noCases];
  const out: ClinicAdminVisitCases = { ...empty, ready: true, waiting: [], sentBack: [], accepted: [], notSent: [] };
  const lines = new Map<string, ClinicOpdSessionLine>();
  for (const p of await cohortStudents(db, cohortId)) {
    for (const v of myVisits(b, p.userId, today)) {
      if (v.date > today) continue;
      const s = sent.get(v.assignmentId);
      const view = forAdmin(visitView(v, s, today, now, undefined, decisions, claims));
      const item: ClinicAdminVisitCase = { ...view, userId: p.userId, name: p.name, roll: p.roll, attendance: attendanceOf(b, p.userId, v), files: view.noCase ? [] : filesOf(s), sessionId: v.sessionId };
      addToLine(lines, v, item);
      if (!s?.paper && !item.noCase) {
        if (item.attendance === "present" && item.state === "to_send") out.notSent.push(item);
      } else if (item.state === "waiting") out.waiting.push(item);
      else if (item.state === "sent_back") out.sentBack.push(item);
      else out.accepted.push(item);
    }
  }
  // What the check saw, on the ones still to decide; that the same file came before, on every one.
  const open = [...out.waiting, ...out.sentBack];
  const idsOf = (list: ClinicAdminVisitCase[]) => list.flatMap((v) => (v.files ?? []).map((f) => f.paperId));
  const [checks, same] = await Promise.all([paperChecks(db, idsOf(open)), sameFiles(db, idsOf([...open, ...out.accepted]))]);
  for (const v of [...open, ...out.accepted]) {
    const files = v.files ?? [];
    const seen = files.map((f) => checks.get(f.paperId)).filter((c) => c !== undefined);
    const check = withSame(seen.length ? { scan: seen.some((c) => c.scan), found: [...new Set(seen.flatMap((c) => c.found))] } : undefined, dayMark(files, same));
    if (check) v.check = check;
  }
  out.waiting.sort((x, y) => String(x.sentAt).localeCompare(String(y.sentAt)));
  for (const list of [out.sentBack, out.accepted, out.notSent]) list.sort((x, y) => y.date.localeCompare(x.date) || (x.name ?? "").localeCompare(y.name ?? ""));
  out.sessions = [...lines.values()].sort((x, y) => y.date.localeCompare(x.date) || (x.batch === y.batch ? 0 : x.batch === "evening" ? -1 : 1));
  return out;
}

function addToLine(lines: Map<string, ClinicOpdSessionLine>, v: ClinicVisit, item: ClinicAdminVisitCase): void {
  if (!v.sessionId) return;
  const waits = item.state === "waiting";
  const line = lines.get(v.sessionId) ?? { sessionId: v.sessionId, date: v.date, batch: v.batch, start: v.start, end: v.end, expected: 0, present: 0, absent: 0, waiting: 0, left: 0 };
  lines.set(v.sessionId, line);
  if (waits) line.waiting++;
  if (v.state === "on_leave") return;
  line.expected++;
  if (item.attendance === "present") line.present++;
  else if (v.state === "absent") line.absent++;
  else if (!waits) line.left++;
}

type LateRule = { on_time: boolean; on_time_by: string | null; on_time_at: string | null };
type AttMemory =
  /** A new row. */
  | { did: "made"; id: string; stamp: string }
  | { did: "out"; id: string; stamp: string }
  /** The admin's Absent, turned into present because they approved it anyway. */
  | { did: "turned"; id: string; stamp: string; note: string | null; by: string | null; /** The late rule's columns as they were, when the table has them. */ late?: LateRule }
  | { did: "kept"; why: "present" | "absent" | "no_session" };
export type LogLite = { id: string; cases: number; absent: boolean; note: string | null; updated_at?: string; source?: string };
type Before = { id: string } & ReturnType<typeof asBefore>;
export type Memory = {
  cases: number;
  log: LogLite | null;
  logId: string;
  attendance: AttMemory;
  days: DayMemory;
  /** When the count was written: a later time on the log means an admin corrected it. */
  stamp?: string;
  /** The day's other PDFs, as they were. */
  others?: Before[];
  /** The OPD session Accept had to make. */
  madeSession?: string | null;
};

/** The OPD session of that day (made when the timetable has none, like Publish does). Null when it was cancelled. */
export async function daySession(db: Db, a: AssignmentRow, actor: string): Promise<{ row: SessionRow | null; made: boolean }> {
  return ensureOpdSession(db, a.cohort_id, a.date, a.batch, timesOf(await loadSettings(db, a.cohort_id)), actor);
}

/** Present that day. A row an admin or a scan already made is only completed (a missing check-out), never changed. */
async function givePresent(db: Db, a: AssignmentRow, s: SessionRow | null, actor: string, stamp: string, turn = false, note = "Case PDF accepted"): Promise<AttMemory> {
  if (!s) return { did: "kept", why: "no_session" };
  const t = sessionTimes(toSession(s));
  const e = must(await db.from("clinic_attendance").select("*").eq("session_id", s.id).eq("user_id", a.user_id).maybeSingle(), null as AttendanceRow | null);
  if (e && !e.in_at) {
    if (!turn) return { did: "kept", why: "absent" };
    // Remembered before the change, so Take back can put exactly this back.
    const { on_time, on_time_by, on_time_at } = e as AttendanceRow & Partial<LateRule>;
    const was = { note: e.note, by: e.marked_by, ...(trackingOf(s).ready ? { late: { on_time: on_time ?? false, on_time_by: on_time_by ?? null, on_time_at: on_time_at ?? null } } : {}) };
    const done = must(await db.from("clinic_attendance").update({ in_at: new Date(t.startsAt).toISOString(), in_method: "manual", out_at: new Date(t.endsAt).toISOString(), out_method: "manual", note, marked_by: actor, updated_at: stamp, ...(trackingOf(s).ready ? { on_time: true, on_time_by: actor, on_time_at: stamp } : {}) }).eq("id", e.id).is("in_at", null).select("id"), [] as { id: string }[]);
    return done.length ? { did: "turned", id: e.id, stamp, ...was } : { did: "kept", why: "present" };
  }
  if (e?.out_at) return { did: "kept", why: "present" };
  if (e) {
    const out = new Date(Math.max(t.endsAt, Date.parse(e.in_at!))).toISOString();
    const done = must(await db.from("clinic_attendance").update({ out_at: out, out_method: "manual", marked_by: actor, updated_at: stamp }).eq("id", e.id).is("out_at", null).select("id"), [] as { id: string }[]);
    return done.length ? { did: "out", id: e.id, stamp } : { did: "kept", why: "present" };
  }
  const id = crypto.randomUUID();
  const r = (await db.from("clinic_attendance").insert({
    id,
    session_id: s.id,
    user_id: a.user_id,
    in_at: new Date(t.startsAt).toISOString(),
    in_method: "manual",
    out_at: new Date(t.endsAt).toISOString(),
    out_method: "manual",
    note,
    marked_by: actor,
    updated_at: stamp,
    ...(trackingOf(s).ready ? { on_time: true, on_time_by: actor, on_time_at: stamp } : {}),
  })) as Res<unknown>;
  // Someone marked them in the same moment: theirs stays.
  if (r.error?.code === "23505") return { did: "kept", why: "present" };
  must(r, null);
  return { did: "made", id, stamp };
}

/** Undoes what Accept did to the attendance. False when an admin changed the row since (it then stays). */
async function takePresentBack(db: Db, m: AttMemory, now: number): Promise<boolean> {
  if (m.did === "kept") return true;
  const e = must(await db.from("clinic_attendance").select("*").eq("id", m.id).maybeSingle(), null as (AttendanceRow & { updated_at?: string | null }) | null);
  if (!e) return true;
  if (Date.parse(e.updated_at ?? "") !== Date.parse(m.stamp)) return false;
  if (m.did === "turned") must(await db.from("clinic_attendance").update({ in_at: null, in_method: null, out_at: null, out_method: null, note: m.note, marked_by: m.by, ...(m.late ?? {}), updated_at: new Date(now).toISOString() }).eq("id", m.id), null);
  else if (m.did === "made") must(await db.from("clinic_attendance").delete().eq("id", m.id), null);
  else must(await db.from("clinic_attendance").update({ out_at: null, out_method: null, updated_at: new Date(now).toISOString() }).eq("id", m.id), null);
  return true;
}

/** The case log as it was before. `seen`: when it was read; false (and nothing changes) when an admin corrected it since. */
async function putLogBack(db: Db, logId: string, before: LogLite | null, seen?: string): Promise<boolean> {
  if (before) {
    const q = db.from("clinic_case_logs").update({ cases: before.cases, absent: before.absent, note: before.note, ...(before.source ? { source: before.source } : {}), ...(before.updated_at ? { updated_at: before.updated_at } : {}) }).eq("id", logId);
    return must(await (seen ? q.eq("updated_at", seen) : q).select("id"), [] as { id: string }[]).length > 0;
  }
  const q = db.from("clinic_case_logs").delete().eq("id", logId);
  return must(await (seen ? q.eq("updated_at", seen) : q).select("id"), [] as { id: string }[]).length > 0;
}

async function loadDecision(db: Db, who: Staff, paperId: string): Promise<{ p: CasePaperRow; a: AssignmentRow }> {
  const found = needStep((await db.from("clinic_case_papers").select("*").eq("id", paperId).maybeSingle()) as Res<CasePaperRow>, null as CasePaperRow | null);
  if (!found) throw new ApiFail("not_found", "That PDF was not found. Reload the list.");
  const p = { ...found };
  await requireStaff(db, who, "opd.papers.review", p.cohort_id);
  await assertSandbox([p.cohort_id]);
  await assertCohortOpen(db, p.cohort_id);
  const rec = needStep((await db.from("clinic_case_records").select("*").eq("id", p.case_id).maybeSingle()) as Res<CaseRecordRow>, null as CaseRecordRow | null);
  const a = rec?.assignment_id ? must(await db.from("clinic_opd_assignments").select("*").eq("id", rec.assignment_id).eq("state", "published").maybeSingle(), null as AssignmentRow | null) : null;
  if (!a) throw new ApiFail("conflict", "This PDF is not for an OPD day in the schedule.");
  return { p, a };
}

/** Moves the PDF to another state, only from the state it was read in. */
async function claim(db: Db, p: CasePaperRow, patch: Record<string, unknown>, now: number): Promise<void> {
  const r = (await db.from("clinic_case_papers").update({ ...patch, updated_at: new Date(now).toISOString() }).eq("id", p.id).eq("status", p.status).select("id")) as Res<{ id: string }[]>;
  if (r.error?.code === "23505") throw new ApiFail("conflict", "The student sent a newer PDF. Reload the list.");
  if (!needStep(r, []).length) throw new ApiFail("conflict", "This PDF just changed. Reload the list.");
}
const asBefore = (p: CasePaperRow) => ({ status: p.status, reviewer_id: p.reviewer_id, reviewed_at: p.reviewed_at, review_note: p.review_note });

const NEWER = "The student sent a newer PDF. Reload the list.";
const arrivedAfter = (x: Pick<CasePaperRow, "uploaded_at">, at: string | null | undefined) => Date.parse(x.uploaded_at ?? "") > Date.parse(at ?? "");

/** Every decision about a day is made inside the batch's lock: it reads, changes and remembers in one step. */
async function lockedPaper<T>(db: Db, paperId: string, work: () => Promise<T>): Promise<T> {
  const p = needStep((await db.from("clinic_case_papers").select("cohort_id").eq("id", paperId).maybeSingle()) as Res<{ cohort_id: string }>, null as { cohort_id: string } | null);
  return p ? withDaysLock(db, p.cohort_id, work) : work();
}

/** How Accept went with the attendance, for the admin. */
export function presentWords(m: Memory): { kept: "present" | "absent" | "no_session" | null; word: string } {
  const kept = m.attendance.did === "kept" ? m.attendance.why : null;
  return { kept, word: kept === "absent" ? " You marked them absent that day, so the attendance stays." : kept === "no_session" ? " That OPD session was cancelled, so no attendance was given." : " Marked present." };
}

/**
 * What Accept does to an OPD day, for case PDFs and for "I got no case" (0 cases) alike: the student is present, the
 * count is written, and the schedule looks again. All of it or nothing, and what it changed is answered so it can be undone.
 * `chosen`: the number is the admin's own decision, without a PDF behind it.
 */
export async function countDay(db: Db, a: AssignmentRow, o: { cases: number; actor: string; present: boolean; chosen?: true; note?: string }, now: number): Promise<Memory> {
  const stamp = new Date(now).toISOString();
  let attendance: AttMemory | null = null;
  let log: { id: string; before: LogLite | null } | null = null;
  let madeSession: string | null = null;
  try {
    const session = await daySession(db, a, o.actor);
    if (session.made) madeSession = session.row?.id ?? null;
    attendance = await givePresent(db, a, session.row, o.actor, stamp, o.present, o.note);
    const old = must(await db.from("clinic_case_logs").select("*").eq("assignment_id", a.id).maybeSingle(), null as (LogLite & { source?: string | null }) | null);
    if (old?.absent && old.source === "admin" && !o.present) throw new ApiFail("conflict", "An admin marked this student absent for the cases of this day, so that stays. Correct the count on the student's page first.");
    const before = old ? { id: old.id, cases: old.cases, absent: old.absent, note: old.note, updated_at: old.updated_at, ...(o.chosen && old.source ? { source: old.source } : {}) } : null;
    const row = must(await db.from("clinic_case_logs").upsert({ assignment_id: a.id, user_id: a.user_id, cohort_id: a.cohort_id, date: a.date, cases: o.cases, absent: false, note: before?.note ?? null, updated_at: stamp, ...(o.chosen ? { source: "admin" } : {}) }, { onConflict: "assignment_id" }).select("id").maybeSingle(), null as { id: string } | null)!;
    log = { id: row.id, before };
    // Enough cases can take later OPD days off (the schedule repairs itself): remembered for Take back.
    const days = await rememberDays(db, a.cohort_id, a.user_id, () => markOpdDirty(db, a.cohort_id, "case_log", now));
    return { cases: o.cases, log: before, logId: row.id, attendance, days, stamp, madeSession };
  } catch (e) {
    if (log) await putLogBack(db, log.id, log.before).catch(() => undefined);
    if (attendance) await takePresentBack(db, attendance, now).catch(() => undefined);
    if (madeSession) await dropUnusedSession(db, madeSession).catch(() => false);
    throw e;
  }
}

/** Back to how it was, when a later step of the same Accept failed. */
export async function undoCount(db: Db, a: AssignmentRow, m: Memory, now: number): Promise<void> {
  await giveBackDays(db, a.cohort_id, a.user_id, m.days, now).catch(() => undefined);
  await putLogBack(db, m.logId, m.log).catch(() => undefined);
  await takePresentBack(db, m.attendance, now).catch(() => undefined);
  if (m.madeSession) await dropUnusedSession(db, m.madeSession).catch(() => false);
}

/** Takes an Accept off the day, after its OPD days were given back. `staying`: a count an admin corrected by hand since is theirs and stays. */
export async function uncountDay(db: Db, a: AssignmentRow, m: Memory, now: number): Promise<{ staying: number | null; clean: boolean }> {
  const readLog = async () => must(await db.from("clinic_case_logs").select("*").eq("id", m.logId).maybeSingle(), null as LogLite | null);
  let log = await readLog();
  let byHand = Boolean(log && (log.cases !== m.cases || log.absent || (m.stamp && log.updated_at && Date.parse(log.updated_at) !== Date.parse(m.stamp))));
  if (!byHand && log && !(await putLogBack(db, m.logId, m.log, log.updated_at))) {
    // Corrected in this very moment.
    log = await readLog();
    byHand = Boolean(log);
  }
  const clean = await takePresentBack(db, m.attendance, now);
  if (m.madeSession) await dropUnusedSession(db, m.madeSession).catch(() => false);
  await markOpdDirty(db, a.cohort_id, "case_log", now);
  return { staying: byHand ? (log?.cases ?? 0) : null, clean };
}

/** Accept, in one tap: the cases count and the student is present that day. `seen`: the number of cases on the admin's screen. */
export async function acceptVisit(db: Db, who: Staff, paperId: string, now: number, notify: Notify = notifyClinic, seen?: number, present = false, shown?: readonly string[]): Promise<ClinicVisitDecideResult> {
  return lockedPaper(db, paperId, () => acceptIn(db, who, paperId, now, notify, seen, present, shown));
}

async function acceptIn(db: Db, who: Staff, paperId: string, now: number, notify: Notify, seen?: number, present = false, shown?: readonly string[]): Promise<ClinicVisitDecideResult> {
  const { p, a } = await loadDecision(db, who, paperId);
  if (p.status === "approved") return { state: "accepted", message: "Already accepted." };
  if (!SENT.includes(p.status)) throw new ApiFail("conflict", p.status === "superseded" ? NEWER : "This PDF has not arrived yet.");
  const count = async () => (await dayCases(db, a.id)).in;
  const records = await count();
  const n = records.length;
  if (!n) throw new ApiFail("conflict", "No cases were written for this day. Send it back.");
  const differs = (is: number) => new ApiFail("conflict", `The student changed the number of cases to ${is}. Reload the list, check it, then accept.`);
  if (seen !== undefined && seen !== n) throw differs(n);
  const stamp = new Date(now).toISOString();
  const day = await dayPapers(db, records);
  // Another PDF came since this screen was drawn: it is never accepted unread. (The screen may also show PDFs that are not cases.)
  // An older app does not say what it showed. It names the newest PDF it knew, so a later one was not on its screen.
  if (day.some((x) => (shown ? !shown.includes(x.id) : arrivedAfter(x, p.uploaded_at)))) throw new ApiFail("conflict", NEWER);
  const others: Before[] = day.filter((x) => x.id !== p.id && (x.status === "submitted" || x.status === "under_review")).map((x) => ({ id: x.id, ...asBefore(x) }));
  await claim(db, p, { status: "approved", reviewer_id: who.id, reviewed_at: stamp, review_note: null }, now);
  let counted: Memory | null = null;
  try {
    // Changed in the same moment: nothing is accepted that the admin did not see.
    const still = (await count()).length;
    if (still !== n) throw differs(still);
    if (others.length) needStep(await db.from("clinic_case_papers").update({ status: "approved", reviewer_id: who.id, reviewed_at: stamp, review_note: null, updated_at: stamp }).in("id", others.map((x) => x.id)), null);
    counted = await countDay(db, a, { cases: n, actor: who.id, present }, now);
    const facts: Memory = { ...counted, others };
    await keepMemory(db, { cohortId: a.cohort_id, userId: a.user_id, entity: "paper", entityId: p.id, action: ACCEPTED, actor: who.id, facts }, now);
    // A case that was only begun goes, so the day's cases are the ones that count. Quiet: the count itself stands.
    const { unfinished } = await dayCases(db, a.id);
    if (unfinished.length) await applyRecordSync(db, { insert: [], restore: [], void: unfinished.map((r) => r.id), blocked: [] }, { cohortId: a.cohort_id, userId: a.user_id, assignmentId: a.id, logId: null, date: a.date, dueOn: null, actor: who.id }, now).catch(() => undefined);
  } catch (e) {
    // All or nothing: back to how it was, and the PDF waits again.
    if (counted) await undoCount(db, a, counted, now);
    await putPapersBack(db, others).catch(() => undefined);
    await db.from("clinic_case_papers").update(asBefore(p)).eq("id", p.id).eq("status", "approved");
    throw e;
  }
  const { kept, word } = presentWords(counted);
  await notify({ userIds: [a.user_id], title: "Your OPD cases are accepted", text: `${casesWord(n)} counted for ${fmtDay(a.date)}.${kept === "absent" || kept === "no_session" ? "" : " You are marked present."}`, sentBy: who.id, link: "/opd" }).catch(() => 0);
  return { state: "accepted", message: `Accepted. ${casesWord(n)} counted.${word}` };
}

/**
 * Approve from an older app or page, which does not show the number of cases. The first tap answers
 * with the number and counts nothing; the next tap by the same admin accepts exactly that number.
 */
export async function acceptFromOlder(db: Db, who: Staff, paperId: string, now: number, notify: Notify = notifyClinic): Promise<ClinicVisitDecideResult> {
  return lockedPaper(db, paperId, async () => {
    const { p, a } = await loadDecision(db, who, paperId);
    const cases = (await dayCases(db, a.id)).in;
    const n = cases.length;
    const day = await dayPapers(db, cases);
    if (p.status !== "approved" && n) {
      const told = (await readMemory(db, p.id, SHOWN)) as { cases?: number; to?: string; at?: string } | null;
      const fresh = told && told.to === who.id && told.cases === n && now - Date.parse(told.at ?? "") < SHOWN_MS;
      // These apps open one PDF at a time, so any of the day may be named: what counts is what came after the first tap.
      const newer = fresh && day.some((x) => arrivedAfter(x, told.at));
      if (!fresh || newer) {
        await keepMemory(db, { cohortId: a.cohort_id, userId: a.user_id, entity: "paper", entityId: p.id, action: SHOWN, actor: who.id, facts: { cases: n, to: who.id, at: new Date(now).toISOString() } }, now);
        if (newer) throw new ApiFail("conflict", NEWER);
        throw new ApiFail("conflict", `The student wrote ${casesWord(n)} for ${fmtDay(a.date)}. Check the PDF, then approve again to count ${n === 1 ? "it" : "them"} and mark the student present.`);
      }
    }
    return acceptIn(db, who, paperId, now, notify, n, false, day.map((x) => x.id));
  });
}

/** The day's other PDFs as they were before. */
async function putPapersBack(db: Db, others: readonly Before[]): Promise<void> {
  for (const { id, ...was } of others) needStep(await db.from("clinic_case_papers").update(was).eq("id", id).eq("status", "approved"), null);
}

/** Send back, with a reason. The student fixes it and sends again. */
export async function sendVisitBack(db: Db, who: Staff, paperId: string, noteIn: string | undefined, now: number, notify: Notify = notifyClinic, wrong?: readonly string[]): Promise<ClinicVisitDecideResult> {
  const note = noteIn?.trim() ?? "";
  if (!note) throw new ApiFail("bad_request", "Write what the student has to fix.", { fields: ["note"] });
  const { p, a } = await loadDecision(db, who, paperId);
  if (p.status === "approved") throw new ApiFail("conflict", "This was already accepted. Take it back first.");
  if (!SENT.includes(p.status)) throw new ApiFail("conflict", p.status === "superseded" ? NEWER : "This PDF has not arrived yet.");
  const at = new Date(now).toISOString();
  const records = (await syncOf(db, a.id)).records;
  const day = await dayPapers(db, records);
  // The day goes back as one, but the reason stands only on the PDFs that have to change. None named: all of them.
  const fix = wrong?.length ? new Set(wrong) : null;
  if (fix && [...fix].some((id) => !day.some((x) => x.id === id))) throw new ApiFail("conflict", NEWER);
  const noteFor = (id: string) => (!fix || fix.has(id) ? note : null);
  const back = { status: "changes_requested", reviewer_id: who.id, reviewed_at: at };
  await claim(db, p, { ...back, review_note: noteFor(p.id) }, now);
  const rest = day.filter((x) => x.id !== p.id && (x.status === "submitted" || x.status === "under_review")).map((x) => x.id);
  for (const [ids, review_note] of [[rest.filter((id) => noteFor(id)), note], [rest.filter((id) => !noteFor(id)), null]] as const)
    if (ids.length) needStep(await db.from("clinic_case_papers").update({ ...back, review_note, updated_at: at }).in("id", ids), null);
  const slot = new Map(records.map((r) => [r.id, r.slot]));
  const nos = fix && fix.size < day.length ? day.filter((x) => fix.has(x.id)).map((x) => slot.get(x.case_id)).filter((n): n is number => typeof n === "number").sort((x, y) => x - y) : [];
  const which = nos.length ? `, ${nos.length > 1 ? "cases" : "case"} ${nos.join(", ").replace(/, ([^,]*)$/, " and $1")} of that day` : "";
  await keepMemory(db, { cohortId: a.cohort_id, userId: a.user_id, entity: "paper", entityId: p.id, action: "visit_sent_back", actor: who.id, facts: { note, ...(nos.length ? { cases: nos } : {}), ...(fix && fix.size > 1 && fix.size === day.length ? { each: true } : {}) } }, now).catch(() => undefined);
  await notify({ userIds: [a.user_id], title: "Fix your OPD case PDF", text: `${fmtDay(a.date)}${which}: ${note.replace(/\s*[\u2013\u2014]\s*/g, ", ").replace(/[.\s]*$/, ".")} Send it again in OPD.`, sentBy: who.id, link: "/opd?view=papers" }).catch(() => 0);
  return { state: "sent_back", message: "Sent back. The student is told why." };
}

function takenBackLine(staying: number | null, clean: boolean): string {
  if (staying === null) return clean ? "Taken back. The cases and the attendance are undone." : "Taken back. The cases are undone. The attendance was changed by hand since, so it stays.";
  const count = `The case count was corrected by hand since, so ${casesWord(staying)} still count.`;
  return clean ? `The PDF is waiting again and its attendance is undone. ${count}` : `The PDF is waiting again. ${count} The attendance was changed by hand too, so it stays.`;
}

/** What Accept did to this day. With several PDFs for one day it is kept on the one that was accepted. */
async function acceptedMemory(db: Db, p: CasePaperRow, papers: readonly CasePaperRow[]): Promise<Memory | null> {
  const own = (await readMemory(db, p.id, ACCEPTED)) as Memory | null;
  if (own) return own;
  for (const x of papers) {
    if (x.id === p.id || x.status !== "approved") continue;
    const m = (await readMemory(db, x.id, ACCEPTED)) as Memory | null;
    if (m?.others?.some((o) => o.id === p.id)) return { ...m, others: [...m.others.filter((o) => o.id !== p.id), { id: x.id, status: "submitted", reviewer_id: null, reviewed_at: null, review_note: null }] };
  }
  return null;
}

/** Take back an Accept: the cases no longer count and the attendance it gave goes. The PDF waits again. */
export async function takeVisitBack(db: Db, who: Staff, paperId: string, now: number, notify: Notify = notifyClinic): Promise<ClinicVisitDecideResult> {
  return lockedPaper(db, paperId, () => takeBackIn(db, who, paperId, now, notify));
}

async function takeBackIn(db: Db, who: Staff, paperId: string, now: number, notify: Notify): Promise<ClinicVisitDecideResult> {
  const { p, a } = await loadDecision(db, who, paperId);
  const papers = await dayPapers(db, (await syncOf(db, a.id)).records);
  if (p.status === "changes_requested" || p.status === "rejected") {
    await claim(db, p, { status: "submitted", reviewer_id: null, reviewed_at: null, review_note: null }, now);
    const same = papers.filter((x) => x.id !== p.id && x.status === "changes_requested" && x.reviewed_at === p.reviewed_at).map((x) => x.id);
    if (same.length) needStep(await db.from("clinic_case_papers").update({ status: "submitted", reviewer_id: null, reviewed_at: null, review_note: null, updated_at: new Date(now).toISOString() }).in("id", same), null);
    await notify({ userIds: [a.user_id], title: "Your OPD case PDF is waiting again", text: `${fmtDay(a.date)}: you do not have to send it again. The admin will look at it.`, sentBy: who.id, link: "/opd?view=papers" }).catch(() => 0);
    return { state: "waiting", message: "Taken back. It is waiting again." };
  }
  if (p.status !== "approved") throw new ApiFail("conflict", "This PDF is already waiting.");
  const m = await acceptedMemory(db, p, papers);
  if (!m) throw new ApiFail("conflict", "This was accepted in an older version, so it cannot be taken back here. Correct the case count on the student's page.");
  await claim(db, p, { status: "submitted", reviewer_id: null, reviewed_at: null, review_note: null }, now);
  let kept: KeptDay[] = [];
  try {
    kept = await giveBackDays(db, a.cohort_id, a.user_id, m.days, now);
  } catch (e) {
    await db.from("clinic_case_papers").update(asBefore(p)).eq("id", p.id).eq("status", "submitted");
    throw e;
  }
  await putPapersBack(db, (m.others ?? []).filter((x) => x.id !== p.id));
  const { staying, clean } = await uncountDay(db, a, m, now);
  await keepMemory(db, { cohortId: a.cohort_id, userId: a.user_id, entity: "paper", entityId: p.id, action: "visit_taken_back", actor: who.id, facts: { cases: m.cases } }, now).catch(() => undefined);
  await notify({ userIds: [a.user_id], title: "Your OPD cases are waiting again", text: `${fmtDay(a.date)}: the admin took back the acceptance. Your PDF is waiting again.`, sentBy: who.id, link: "/opd" }).catch(() => 0);
  return { state: "waiting", message: `${takenBackLine(staying, clean)}${keptLine(kept)}` };
}

type Tell = (n: { userIds: string[]; title: string; html: string; type: "message"; sentBy: string; alsoEmail: true }) => Promise<unknown>;
const tellAndEmail: Tell = async (n) => (await import("@/lib/notify/send")).sendNotifications(n);
const plain = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);

/**
 * "Remove and ask again": the day's PDFs leave every list and the student sends the day afresh, told
 * why in the app and by email. An approved day is taken back first (its cases and the attendance it
 * gave). The files themselves stay in private storage, with a history row.
 */
export async function askAgain(db: Db, who: Staff, paperId: string, noteIn: string | undefined, now: number, tell: Tell = tellAndEmail): Promise<ClinicVisitDecideResult> {
  const note = noteIn?.trim() ?? "";
  if (!note) throw new ApiFail("bad_request", "Write why, for the student.", { fields: ["note"] });
  const a = await lockedPaper(db, paperId, async () => {
    const { p, a } = await loadDecision(db, who, paperId);
    if (!SENT.includes(p.status)) throw new ApiFail("conflict", p.status === "superseded" ? NEWER : "This PDF is not here any more. Reload the list.");
    if (p.status === "approved") await takeBackIn(db, who, paperId, now, async () => 0);
    const ids = (await dayPapers(db, (await syncOf(db, a.id)).records)).map((x) => x.id);
    if (ids.length) needStep(await db.from("clinic_case_papers").update({ status: "abandoned", reviewer_id: who.id, updated_at: new Date(now).toISOString() }).in("id", ids), null);
    await keepMemory(db, { cohortId: a.cohort_id, userId: a.user_id, entity: "paper", entityId: p.id, action: "visit_asked_again", actor: who.id, facts: { note, papers: ids } }, now).catch(() => undefined);
    return a;
  });
  const last = addDays(a.date, (await paperRules(db, a.cohort_id)).graceDays);
  const by = last > todayOf(now) ? `Last date: ${fmtDay(last)}.` : "Please send it today.";
  await tell({ userIds: [a.user_id], title: "Send your OPD PDFs again", html: `<p>We removed the PDFs you sent for ${fmtDay(a.date)}. ${plain(note)}</p><p>Please send them again, one PDF for each case. ${by}</p><p><a href="https://vibhapsychology.com/opd?view=papers">Send my cases</a></p>`, type: "message", sentBy: who.id, alsoEmail: true }).catch(() => undefined);
  return { state: "to_send", message: "Removed. The student is asked to send again, in the app and by email." };
}

export const NOT_THERE = "The admin marked you absent for this day. If you came, tell the admin.";

/** "Absent" after Approve, when the admin says the cases go too: the approval is taken back, the PDF goes back with the reason, and the student is absent. */
async function absentWithCases(db: Db, who: Staff, paperId: string, now: number, notify: Notify): Promise<ClinicVisitDecideResult> {
  const { p, a } = await loadDecision(db, who, paperId);
  if (p.status !== "approved") throw new ApiFail("conflict", "These cases are not approved any more. Reload the list.");
  const rec = must(await db.from("clinic_case_records").select("*").eq("id", p.case_id).maybeSingle(), null as CaseRecordRow | null);
  if (!(await sendAcceptedBack(db, who, p, rec, NOT_THERE, now, async () => 0))) throw new ApiFail("conflict", "These cases were counted in an older version. Correct the count on the student's page, then mark Absent.");
  const { row } = await daySession(db, a, who.id);
  if (!row) throw new ApiFail("conflict", "That OPD session was cancelled, so there is no attendance to change. The cases are taken back.");
  const { bulkMark } = await import("./tracking-admin");
  await bulkMark(db, row.id, { userIds: [a.user_id], action: "absent", overrideLeave: true }, who.id, now);
  await notify({ userIds: [a.user_id], title: "Your OPD day changed", text: `${fmtDay(a.date)}: ${NOT_THERE} The cases of that day do not count now.`, sentBy: who.id, link: "/opd" }).catch(() => 0);
  return { state: "sent_back", message: "Marked absent. The cases are taken back." };
}

/** An admin wrote the count of a day by hand and says the student was there: present too. Nothing changes when they already are. */
export async function presentWithCount(db: Db, a: AssignmentRow, actor: string, now: number, note?: string): Promise<boolean> {
  const { row } = await daySession(db, a, actor);
  return (await givePresent(db, a, row, actor, new Date(now).toISOString(), true, note)).did !== "kept";
}

export async function decideVisit(db: Db, who: Staff, paperId: string, body: z.infer<typeof visitDecideSchema>, now: number, notify: Notify = notifyClinic): Promise<ClinicVisitDecideResult> {
  // Changing an Absent, or marking one, is the Super Admin's, as with every mark by hand. Staff who may only review PDFs approve and send back.
  if ((body.present || body.decision === "absent") && who.role !== "admin") throw new ApiFail("forbidden", "Only the Super Admin can change an Absent mark.");
  // "I got no case" has no PDF: the OPD day's own id stands in its place.
  if (await noCaseOn(db, paperId)) return (await import("./no-case")).decideNoCase(db, who, paperId, body, now, notify);
  if (body.decision === "accept") {
    if (body.cases === undefined) throw new ApiFail("bad_request", "Reload the list, check the number of cases, then accept.", { fields: ["cases"] });
    return acceptVisit(db, who, paperId, now, notify, body.cases, body.present, body.papers);
  }
  if (body.decision === "absent") return absentWithCases(db, who, paperId, now, notify);
  if (body.decision === "ask_again") return askAgain(db, who, paperId, body.note, now);
  if (body.decision === "send_back") return sendVisitBack(db, who, paperId, body.note, now, notify, body.wrong);
  return takeVisitBack(db, who, paperId, now, notify);
}

/** Is this paper the one PDF of an OPD day that is not counted yet? "I was absent" counts nothing. (Older app versions still decide it on the paper route.) */
export async function isOpenVisitPaper(db: Db, rec: Pick<CaseRecordRow, "source" | "assignment_id"> | null): Promise<boolean> {
  if (rec?.source !== "opd" || !rec.assignment_id) return false;
  const log = (await db.from("clinic_case_logs").select("id, absent").eq("assignment_id", rec.assignment_id).maybeSingle()) as Res<{ id: string; absent: boolean }>;
  return !log.error && (!log.data || log.data.absent);
}

/**
 * "Ask for changes" or "Not accepted" from an older app on a day already accepted: it is taken back
 * first (cases, attendance and days), then sent back with the note. False when this paper is not such a day.
 */
export async function sendAcceptedBack(db: Db, who: Staff, p: CasePaperRow, rec: CaseRecordRow | null, note: string | undefined, now: number, notify: Notify): Promise<boolean> {
  if (p.status !== "approved" || rec?.source !== "opd" || !rec.assignment_id) return false;
  if (!(await acceptedMemory(db, p, await dayPapers(db, (await syncOf(db, rec.assignment_id)).records)))) return false;
  if (!note?.trim()) throw new ApiFail("bad_request", "Write what the student has to fix.", { fields: ["note"] });
  // One notice, not two: only the reason reaches the student.
  await takeVisitBack(db, who, p.id, now, async () => 0);
  await sendVisitBack(db, who, p.id, note, now, notify);
  return true;
}
