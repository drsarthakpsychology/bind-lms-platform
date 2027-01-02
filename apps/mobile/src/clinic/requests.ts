import type * as W from "@/api/contract";
import { arr, bool, num, obj, str, strOr } from "@/admin/safe";
import { dateLabel, rangeLabel, relDay } from "./logic";
import { DEFAULT_MAX_BYTES, readCheck } from "./papers";

/**
 * Readers and words for the admin's one Requests page (leave, OPD leave,
 * online) and for the cases of an OPD day (one count, one PDF). Pure: the
 * calls live in ./api.ts and ./visit-upload.ts.
 */
const oneOf = <T extends string>(v: unknown, list: readonly T[], d: T): T => (list.includes(v as T) ? (v as T) : d);

/* --------------------------------------------------------------- requests */

export const REQUEST_SECTIONS: { id: W.ClinicRequestSection; title: string; none: string }[] = [
  { id: "leave", title: "Leave", none: "No leave requests waiting." },
  { id: "opd", title: "OPD leave", none: "No OPD leave waiting." },
  { id: "online", title: "Online", none: "No online requests waiting." },
];

function readItem(v: unknown, section: W.ClinicRequestSection): W.ClinicRequestItem | null {
  const r = obj(v);
  if (!str(r.id)) return null;
  const p = r.partners && typeof r.partners === "object" ? obj(r.partners) : null;
  const l = r.leaves && typeof r.leaves === "object" ? obj(r.leaves) : null;
  return {
    id: str(r.id),
    section,
    source: oneOf(r.source, ["leave", "range", "change", "online"] as const, "leave"),
    userId: str(r.userId),
    name: strOr(r.name),
    roll: strOr(r.roll),
    what: str(r.what),
    reason: strOr(r.reason),
    status: oneOf(r.status, ["waiting", "approved", "declined"] as const, "waiting"),
    note: strOr(r.note),
    createdAt: str(r.createdAt),
    decidedAt: strOr(r.decidedAt),
    leaves: l ? { uses: num(l.uses), left: num(l.left), over: bool(l.over) } : null,
    ...(p && str(p.names) ? { partners: { names: str(p.names), note: strOr(p.note) } } : {}),
  };
}

export function readRequests(v: unknown): W.ClinicRequests {
  const r = obj(v);
  const s = obj(r.sections);
  const part = (id: W.ClinicRequestSection) => {
    const p = obj(s[id]);
    const list = (x: unknown) => arr(x).map((i) => readItem(i, id)).filter((i): i is W.ClinicRequestItem => !!i);
    return { waiting: list(p.waiting), decided: list(p.decided) };
  };
  return {
    v: 1,
    cohorts: arr(r.cohorts).map((c) => ({ id: str(obj(c).id), name: str(obj(c).name, "Cohort") })).filter((c) => c.id),
    cohortId: strOr(r.cohortId),
    canWrite: bool(r.canWrite),
    sections: { leave: part("leave"), opd: part("opd"), online: part("online") },
    ...(readNeedsDay(r.needsDay).length ? { needsDay: readNeedsDay(r.needsDay) } : {}),
  };
}

export const readDecided = (v: unknown): W.ClinicRequestDecideResult => {
  const r = obj(v);
  const g = r.giveDay && typeof r.giveDay === "object" ? obj(r.giveDay) : null;
  return { ok: true, status: oneOf(r.status, ["waiting", "approved", "declined"] as const, "waiting"), message: str(r.message, "Saved."), ...(g && str(g.userId) ? { giveDay: { userId: str(g.userId), dates: arr(g.dates).map((d) => str(d)).filter(Boolean) } } : {}) };
};

/** "Uses 1 leave, 2 left" or "Uses 1 leave, none left"; null when it uses none. */
export function requestCost(l: W.ClinicRequestItem["leaves"]): string | null {
  return l ? `Uses ${l.uses} ${l.uses === 1 ? "leave" : "leaves"}, ${l.left > 0 ? `${l.left} left` : "none left"}` : null;
}

/* ----------------------------------------------------- one OPD day's cases */

/** One PDF for each case, case 1 first. */
export const readFiles = (v: unknown): W.ClinicCaseFile[] => arr(v).map(obj).map((f) => ({ paperId: str(f.paperId), name: strOr(f.name), caseNo: typeof f.caseNo === "number" ? f.caseNo : null, ...(typeof f.fix === "boolean" ? { fix: f.fix, note: strOr(f.note) } : {}) })).filter((f) => f.paperId);
const DECIDED = ["accepted", "sent_back", "not_accepted", "taken_back", "asked_again"] as const;
/** What was decided before (nothing from an older server). */
export const readEarlier = (v: unknown): { earlier?: W.ClinicPaperDecision[] } => {
  const list = arr(v).map(obj).filter((d) => str(d.at) && DECIDED.includes(d.decision as never));
  return list.length ? { earlier: list.map((d) => ({ at: str(d.at), decision: d.decision as W.ClinicPaperDecision["decision"], reason: strOr(d.reason), ...(Array.isArray(d.caseNos) ? { caseNos: d.caseNos.filter((n): n is number => typeof n === "number") } : {}) })) } : {};
};
/** "Case 2". */
export const caseName = (f: Pick<W.ClinicCaseFile, "caseNo">, i: number): string => `Case ${f.caseNo ?? i + 1}`;
/** "3 cases"; says so when there are fewer PDFs than cases (the website's words). */
export const sentWords = (n: number, files: number): string => `${caseCount(n)}${files && files < n ? `, only ${files} ${files === 1 ? "PDF" : "PDFs"}` : ""}`;

/** "I didn't get a case", on the lists of an OPD day's cases. Missing from older servers. */
export const readNoCase = (v: unknown): { noCase?: W.ClinicNoCase } => (v && typeof v === "object" ? { noCase: { note: strOr(obj(v).note), ...("reachedAt" in obj(v) ? { reachedAt: strOr(obj(v).reachedAt) } : {}) } } : {});

export function readVisitCase(v: unknown): W.ClinicVisitCase | null {
  const r = obj(v);
  if (!str(r.assignmentId) || !/^\d{4}-\d{2}-\d{2}$/.test(str(r.date))) return null;
  return {
    assignmentId: str(r.assignmentId),
    date: str(r.date),
    batch: oneOf(r.batch, ["morning", "evening"] as const, "morning"),
    start: strOr(r.start),
    end: strOr(r.end),
    state: oneOf(r.state, ["to_send", "waiting", "sent_back", "accepted"] as const, "to_send"),
    cases: typeof r.cases === "number" ? r.cases : null,
    paperId: strOr(r.paperId),
    fileName: strOr(r.fileName),
    sentAt: strOr(r.sentAt),
    note: strOr(r.note),
    canSend: bool(r.canSend),
    files: readFiles(r.files),
    ...readNoCase(r.noCase),
    ...(r.canNoCase === true ? { canNoCase: true as const } : {}),
    ...readEarlier(r.earlier),
    ...(/^\d{4}-\d{2}-\d{2}$/.test(str(r.lastDate)) ? { lastDate: str(r.lastDate) } : {}),
  };
}

export function readMyVisits(v: unknown): W.ClinicMyVisitCases {
  const r = obj(v);
  return {
    v: 1,
    ready: bool(r.ready),
    cohortId: strOr(r.cohortId),
    maxBytes: num(r.maxBytes) > 0 ? num(r.maxBytes) : DEFAULT_MAX_BYTES,
    visits: arr(r.visits).map(readVisitCase).filter((x): x is W.ClinicVisitCase => !!x),
  };
}
export const NO_VISITS: W.ClinicMyVisitCases = { v: 1, ready: false, cohortId: null, maxBytes: DEFAULT_MAX_BYTES, visits: [] };

function readLine(v: unknown): W.ClinicOpdSessionLine {
  const r = obj(v);
  return { sessionId: str(r.sessionId), date: str(r.date), batch: oneOf(r.batch, ["morning", "evening"] as const, "morning"), start: strOr(r.start), end: strOr(r.end), expected: num(r.expected), present: num(r.present), absent: num(r.absent), waiting: num(r.waiting), left: num(r.left) };
}

/** "2 to approve", "1 not sent yet", or how many came (the website's words). */
export function lineWords(s: W.ClinicOpdSessionLine): { text: string; tone: "info" | "quiet" | "ok" } {
  if (s.waiting) return { text: `${s.waiting} to approve`, tone: "info" };
  if (s.left) return { text: `${s.left} not sent yet`, tone: "quiet" };
  return { text: `${s.present} of ${s.expected} present`, tone: "ok" };
}

/** Students who need an OPD day: the row stays until the server says one was given. */
export const readNeedsDay = (v: unknown): W.ClinicNeedsDay[] =>
  arr(v)
    .map(obj)
    .map((o): W.ClinicNeedsDay => {
      const cancelled = arr(o.cancelled).map(String);
      const on = obj(o.suggested);
      const batch = on.batch === "morning" || on.batch === "evening" ? on.batch : null;
      return { userId: str(o.userId), name: strOr(o.name), dates: arr(o.dates).map(String), ...(cancelled.length ? { cancelled } : {}), ...(batch && str(on.date) ? { suggested: { date: str(on.date), batch } } : {}) };
    })
    .filter((o) => o.userId);
/** Why a student needs a day, and the free day to offer: "OPD cancelled on Mon, 21 Dec. Suggested: Thu, 24 Dec, morning". */
export function needsDayLine(n: W.ClinicNeedsDay, day: (d: string) => string): string {
  const off = n.cancelled ?? [];
  const other = n.dates.filter((d) => !off.includes(d));
  const parts = [off.length ? `OPD cancelled on ${off.map(day).join(", ")}` : "", other.length ? `In place of ${other.map(day).join(", ")}` : "", n.suggested ? `Suggested: ${day(n.suggested.date)}, ${n.suggested.batch}` : ""];
  return parts.filter(Boolean).join(". ");
}

/** The day picker, open with this student already picked. */
export const giveDayHref = (userId: string, on?: { date: string; batch: string }): string => `/admin/clinic/opd-day?student=${encodeURIComponent(userId)}${on ? `&date=${on.date}&batch=${on.batch}` : ""}`;

export function readAdminVisits(v: unknown): W.ClinicAdminVisitCases {
  const r = obj(v);
  const list = (x: unknown) =>
    arr(x)
      .map((i): W.ClinicAdminVisitCase | null => {
        const c = readVisitCase(i);
        const o = obj(i);
        return c && str(o.userId) ? { ...c, userId: str(o.userId), name: strOr(o.name), roll: strOr(o.roll), attendance: oneOf(o.attendance, ["none", "present", "absent"] as const, "none"), files: readFiles(o.files), sessionId: strOr(o.sessionId), ...readCheck(o.check) } : null;
      })
      .filter((i): i is W.ClinicAdminVisitCase => !!i);
  return { v: 1, ready: bool(r.ready), cohorts: arr(r.cohorts).map((c) => ({ id: str(obj(c).id), name: str(obj(c).name, "Cohort") })).filter((c) => c.id), cohortId: strOr(r.cohortId), waiting: list(r.waiting), sentBack: list(r.sentBack), accepted: list(r.accepted), notSent: list(r.notSent), ...(Array.isArray(r.sessions) ? { sessions: arr(r.sessions).map(readLine).filter((x) => x.sessionId) } : {}) };
}

export const readVisitDecided = (v: unknown): W.ClinicVisitDecideResult => ({ state: oneOf(obj(v).state, ["to_send", "waiting", "sent_back", "accepted"] as const, "waiting"), message: str(obj(v).message, "Saved.") });

/** "2 cases", "1 case". */
export const caseCount = (n: number): string => `${n} ${n === 1 ? "case" : "cases"}`;

/** "Today, morning, 11 am to 2 pm" (the times only when the day has them). */
export function visitLine(v: Pick<W.ClinicVisitCase, "date" | "batch" | "start" | "end">, today: string): string {
  const day = relDay(v.date, today) === dateLabel(v.date) ? dateLabel(v.date) : relDay(v.date, today);
  return [day, v.batch, v.start && v.end ? rangeLabel(v.start, v.end) : ""].filter(Boolean).join(", ");
}

/** The student's days: to send (or fix) first, then what was sent. */
export function splitVisits(visits: readonly W.ClinicVisitCase[]): { todo: W.ClinicVisitCase[]; sent: W.ClinicVisitCase[] } {
  const todo = visits.filter((v) => v.state === "sent_back" || (v.state === "to_send" && v.canSend));
  return { todo, sent: visits.filter((v) => !todo.includes(v) && v.state !== "to_send") };
}

/** Before any case PDF is sent, and when one comes back for it. The same words on the website and in the app. */
export const PATIENT_DETAILS = {
  remind: "First remove the patient's name, phone number and address from the PDF.",
  tick: "I removed the patient's details",
  missing: "Remove the patient's details, then tick the box.",
  check: "Before you accept, check that no patient's name, phone number or address shows.",
  reason: "Patient details showing",
  note: "Patient details showing. Remove the patient's name, phone number and address, then send it again.",
} as const;
