import "server-only";
import { z } from "zod";
import type { AdminReflection, AdminReflections, MyReflections, ReflectionBody, ReflectionCase, ReflectionCounts, ReflectionQuestion, ReflectionSaved } from "@/lib/app-api/contract-day";
import type { ClinicBatch } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { findPatientDetailsBy, patientDetailsMessage } from "@/lib/privacy/patient-details";
import { stripMarkup } from "@/lib/sanitize";
import { casesDoneOf, casesOnDay, isOfflineCase } from "./case-count";
import { adminCohort, cohortStudents, must, studentCohort, type Db } from "./data";
import { daySettings, needDay, notReady, softDay, type DayRes } from "./day-settings";
import { needStep, requireStaff, softAll, type CasePaperRow, type CaseRecordRow, type Staff } from "./papers/records";
import { addDays, instant, localDate } from "./time";

/**
 * A reflection for each case (owner, 26 Dec 2026): three questions, due a set
 * number of days after the OPD day, late ones still taken and marked. The
 * admin only reads them. Table clinic_reflections (2026_12_26_server_day.sql).
 *
 * TWO NUMBERS, NEVER ONE. `accepted` is the one case count (./case-count.ts)
 * that the planner, the screens and the certificate use as always: nothing
 * here changes it. `complete` is how many of those also have a reflection.
 * Only the switch cert_needs_reflections lets the certificate look at it.
 */
export const REFLECTION_MAX = 600;
export const QUESTIONS: ReflectionQuestion[] = [
  { key: "surprised", text: "What surprised you about this patient?" },
  { key: "differently", text: "What would you ask differently next time?" },
  { key: "hard", text: "What did you find hard?" },
];
const KEYS = ["surprised", "differently", "hard"] as const;
/** Written without internet: the time on the phone is believed for this long. */
const BACK_MS = 3 * 86_400_000;
const SHOWN = 100;

const words = z.string().max(4000);
export const reflectionSchema = z
  .object({ caseId: z.string().uuid(), answers: z.object({ surprised: words, differently: words, hard: words }).strict(), clientId: z.string().regex(/^[A-Za-z0-9_-]{8,64}$/), writtenAt: z.string().datetime({ offset: true }).optional(), falseAlarm: z.literal(true).optional() })
  .strict();

type Row = { id: string; case_id: string; cohort_id: string; user_id: string; surprised: string; differently: string; hard: string; late: boolean; false_alarm: boolean; client_id: string; written_at: string; changed_at: string | null };
type LogRow = { assignment_id: string; user_id: string; cases: number; absent: boolean };
type Day = { id: string; batch: ClinicBatch };
type Known = { records: CaseRecordRow[]; sent: Set<string>; logs: LogRow[]; days: Map<string, Day>; rows: Map<string, Row> };
type Rules = { days: number; from: string | null };

const iso = (ms: number) => new Date(ms).toISOString();
const SENT: readonly string[] = ["submitted", "under_review", "approved", "changes_requested", "rejected"];

/** Everything the two numbers and the list need. Null before the papers step or this one. */
async function load(db: Db, cohortId: string, userId?: string): Promise<Known | null> {
  const own = <Q extends { eq: (c: string, v: string) => Q }>(q: Q): Q => (userId ? q.eq("user_id", userId) : q);
  const [rows, records, papers, logs, days] = await Promise.all([
    softAll<Row>(() => own(db.from("clinic_reflections").select("*").eq("cohort_id", cohortId)).order("id")),
    softAll<CaseRecordRow>(() => own(db.from("clinic_case_records").select("*").eq("cohort_id", cohortId).neq("completion", "void")).order("id")),
    softAll<Pick<CasePaperRow, "case_id" | "status">>(() => own(db.from("clinic_case_papers").select("id, case_id, status").eq("cohort_id", cohortId).eq("kind", "case")).order("id")),
    softAll<LogRow>(() => own(db.from("clinic_case_logs").select("id, assignment_id, user_id, cases, absent").eq("cohort_id", cohortId)).order("id")),
    softAll<Day>(() => own(db.from("clinic_opd_assignments").select("id, batch").eq("cohort_id", cohortId).eq("state", "published")).order("id")),
  ]);
  if (!rows || !records || !papers || !logs || !days) return null;
  return { records, logs, sent: new Set(papers.filter((p) => SENT.includes(p.status)).map((p) => p.case_id)), days: new Map(days.map((d) => [d.id, d])), rows: new Map(rows.map((r) => [r.case_id, r])) };
}

/** The first moment that is too late. Null: an old case, never late. */
export const dueMs = (date: string, r: Rules): number | null => (r.from && date >= r.from ? instant(addDays(date, r.days + 1), "00:00") : null);

function view(rec: CaseRecordRow, k: Known, accepted: boolean, r: Rules, now: number): ReflectionCase {
  const row = k.rows.get(rec.id) ?? null;
  const due = dueMs(rec.case_date, r);
  return {
    caseId: rec.id,
    assignmentId: rec.assignment_id,
    date: rec.case_date,
    batch: k.days.get(rec.assignment_id ?? "")?.batch ?? null,
    caseNo: rec.slot,
    accepted,
    state: row ? "written" : due === null ? "old" : now < due ? "todo" : "late",
    dueAt: due === null ? null : iso(due),
    canEdit: !row || mayEdit(row, due, now),
    written: row ? { answers: { surprised: row.surprised, differently: row.differently, hard: row.hard }, at: iso(Date.parse(row.written_at)), changedAt: row.changed_at ? iso(Date.parse(row.changed_at)) : null, late: row.late } : null,
  };
}
const mayEdit = (row: Pick<Row, "written_at">, due: number | null, now: number) => (due !== null && now < due) || localDate(now) === localDate(Date.parse(row.written_at));

/** One student's cases, oldest first, and the two numbers. */
function casesOf(k: Known, userId: string, r: Rules, now: number): { cases: ReflectionCase[]; counts: ReflectionCounts } {
  const mine = k.records.filter((x) => x.user_id === userId);
  const logs = k.logs.filter((l) => l.user_id === userId);
  const cases: ReflectionCase[] = [];
  for (const rec of mine.filter(isOfflineCase)) cases.push(view(rec, k, true, r, now));
  const byDay = new Map<string, CaseRecordRow[]>();
  for (const rec of mine) if (!isOfflineCase(rec) && rec.assignment_id && k.days.has(rec.assignment_id)) byDay.set(rec.assignment_id, [...(byDay.get(rec.assignment_id) ?? []), rec]);
  for (const [day, list] of byDay) {
    // Never more accepted cases than the day's accepted number.
    const n = casesOnDay(logs.find((l) => l.assignment_id === day));
    list.sort((a, b) => (a.slot ?? 99) - (b.slot ?? 99)).forEach((rec, i) => {
      if (i < n || k.sent.has(rec.id)) cases.push(view(rec, k, i < n, r, now));
    });
  }
  cases.sort((a, b) => a.date.localeCompare(b.date) || (a.caseNo ?? 0) - (b.caseNo ?? 0) || a.caseId.localeCompare(b.caseId));
  const accepted = casesDoneOf(logs, mine);
  const complete = Math.min(accepted, cases.filter((c) => c.accepted && c.written).length);
  return { cases, counts: { accepted, complete, missing: accepted - complete } };
}

const rulesOf = (s: { reflectionDays: number; reflectionsFrom: string | null }): Rules => ({ days: s.reflectionDays, from: s.reflectionsFrom });
const ORDER = { late: 0, todo: 1, old: 2, written: 3 } as const;

/** GET /clinic/reflections */
export async function myReflections(db: Db, userId: string, cohort: string | null, now: number): Promise<MyReflections> {
  const c = await studentCohort(db, userId, cohort);
  const empty: MyReflections = { v: 1, ready: false, cohortId: c?.cohortId ?? null, days: 2, questions: QUESTIONS, maxLength: REFLECTION_MAX, counts: { accepted: 0, complete: 0, missing: 0 }, cases: [] };
  if (!c) return empty;
  const s = await daySettings(db, c.cohortId);
  const k = s.reflections ? await load(db, c.cohortId, userId) : null;
  if (!k) return { ...empty, days: s.reflectionDays };
  const { cases, counts } = casesOf(k, userId, rulesOf(s), now);
  // What is to be written first, the nearest last day on top; then the written ones, newest first.
  const sorted = [...cases].sort((a, b) => ORDER[a.state] - ORDER[b.state] || (a.state === "written" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
  return { ...empty, ready: true, days: s.reflectionDays, counts, cases: sorted };
}

/** The student's words: no markup, no runs of blank lines. */
const clean = (s: string) => stripMarkup(s).replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim();

/** PUT /clinic/reflections. The same save sent again changes nothing. */
export async function saveReflection(db: Db, userId: string, b: ReflectionBody, now: number): Promise<ReflectionSaved> {
  const rec = needStep((await db.from("clinic_case_records").select("*").eq("id", b.caseId).eq("user_id", userId).neq("completion", "void").maybeSingle()) as DayRes<CaseRecordRow>, null as CaseRecordRow | null);
  if (!rec) throw new ApiFail("not_found", "That case was not found. Reload and look again.");
  const s = await daySettings(db, rec.cohort_id);
  if (!s.reflections) throw notReady();
  const r = rulesOf(s);
  const find = async () => {
    const k = await load(db, rec.cohort_id, userId);
    if (!k) throw notReady();
    return { k, ...casesOf(k, userId, r, now) };
  };
  const before = await find();
  if (!before.cases.some((c) => c.caseId === rec.id)) throw new ApiFail("conflict", "Send the case PDF first, then write the reflection.");
  const answer = async (): Promise<ReflectionSaved> => {
    const after = await find();
    return { case: after.cases.find((c) => c.caseId === rec.id)!, counts: after.counts };
  };

  const text = { surprised: clean(b.answers.surprised), differently: clean(b.answers.differently), hard: clean(b.answers.hard) };
  const fields = KEYS.filter((x) => !text[x] || text[x].length > REFLECTION_MAX).map((x) => `answers.${x}`);
  if (fields.length) throw new ApiFail("bad_request", KEYS.some((x) => !text[x]) ? "Answer all three questions." : `Keep each answer under ${REFLECTION_MAX} letters.`, { fields });
  const me = must((await db.from("profiles").select("name").eq("id", userId).maybeSingle()) as DayRes<{ name: string | null }>, null as { name: string | null } | null);
  const found = findPatientDetailsBy(me?.name, text.surprised, text.differently, text.hard);
  if (found.length && !b.falseAlarm) throw new ApiFail("bad_request", patientDetailsMessage(found)!, { patientDetails: found });

  // The moment it was written: the phone's time when it is believable, never ahead of now.
  const said = b.writtenAt ? Date.parse(b.writtenAt) : now;
  const at = said <= now && now - said <= BACK_MS ? said : now;
  const due = dueMs(rec.case_date, r);
  const put = { ...text, false_alarm: found.length > 0, client_id: b.clientId };
  let row = before.k.rows.get(rec.id) ?? null;
  if (!row) {
    const made = (await db.from("clinic_reflections").insert({ id: crypto.randomUUID(), case_id: rec.id, cohort_id: rec.cohort_id, user_id: userId, ...put, late: due !== null && at >= due, written_at: iso(at), changed_at: null })) as DayRes<null>;
    if (made.error?.code !== "23505") {
      needDay(made, null);
      return answer();
    }
    // The same save twice in one moment.
    row = must((await db.from("clinic_reflections").select("*").eq("case_id", rec.id).eq("user_id", userId).maybeSingle()) as DayRes<Row>, null as Row | null);
  }
  if (!row) throw new ApiFail("conflict", "That did not save. Try again.");
  const same = KEYS.every((x) => row![x] === text[x]);
  if (row.client_id === b.clientId || same) return answer();
  if (!mayEdit(row, due, at)) throw new ApiFail("conflict", "This reflection cannot be changed any more.", { reason: "too_late" });
  // A copy that waited on the phone never writes over a newer one.
  if (at < Date.parse(row.changed_at ?? row.written_at)) return answer();
  must(await db.from("clinic_reflections").update({ ...put, changed_at: iso(at) }).eq("id", row.id).eq("user_id", userId), null);
  return answer();
}

/** GET /clinic/admin/reflections. Reading only. */
export async function adminReflections(db: Db, who: Staff, q: { cohort: string | null; user: string | null; date: string | null }, now: number): Promise<AdminReflections> {
  const { cohortId } = await adminCohort(db, q.cohort);
  const empty: AdminReflections = { v: 1, ready: false, on: false, cohortId, questions: QUESTIONS, people: [], items: [], more: false };
  if (!cohortId) return empty;
  await requireStaff(db, who, "opd.papers.review", cohortId);
  const s = await daySettings(db, cohortId);
  if (!s.ready) return empty;
  const k = await load(db, cohortId);
  if (!k) return empty;
  const items: AdminReflection[] = [];
  const people: AdminReflections["people"] = [];
  for (const p of await cohortStudents(db, cohortId)) {
    const { cases, counts } = casesOf(k, p.userId, rulesOf(s), now);
    const who = { userId: p.userId, name: p.name, roll: p.roll };
    if (cases.length || counts.accepted) people.push({ ...who, ...counts, late: cases.filter((c) => c.state === "late").length });
    for (const { canEdit: _edit, ...c } of cases) {
      void _edit;
      if ((q.user && p.userId !== q.user) || (q.date && c.date !== q.date)) continue;
      items.push({ ...who, ...c, falseAlarm: k.rows.get(c.caseId)?.false_alarm ?? false });
    }
  }
  items.sort((a, b) => b.date.localeCompare(a.date) || (a.name ?? "").localeCompare(b.name ?? "") || (a.caseNo ?? 0) - (b.caseNo ?? 0));
  const all = q.user || q.date;
  return { ...empty, ready: true, on: s.reflections, people, items: all ? items : items.slice(0, SHOWN), more: !all && items.length > SHOWN };
}

/** The two numbers of these students, for the certificate. Null when they cannot be read yet. */
export async function reflectionCounts(db: Db, cohortId: string, userIds: readonly string[], now: number): Promise<Map<string, ReflectionCounts> | null> {
  const k = await load(db, cohortId, userIds.length === 1 ? userIds[0] : undefined);
  return k && new Map(userIds.map((u) => [u, casesOf(k, u, { days: 2, from: null }, now).counts]));
}

/** Cases whose last day is today and that have no reflection yet: one line for each student. For the clock. */
export async function dueToday(db: Db, cohortId: string, r: Rules, now: number): Promise<{ userId: string; date: string; cases: number }[]> {
  const today = localDate(now);
  const day = addDays(today, -r.days);
  if (!r.from || day < r.from) return [];
  const recs = softDay((await db.from("clinic_case_records").select("*").eq("cohort_id", cohortId).eq("case_date", day).neq("completion", "void")) as DayRes<CaseRecordRow[]>, []);
  if (!recs?.length) return [];
  const k = await load(db, cohortId);
  if (!k) return [];
  return [...new Set(recs.map((x) => x.user_id))].flatMap((userId) => {
    const n = casesOf(k, userId, r, now).cases.filter((c) => c.date === day && c.state === "todo").length;
    return n ? [{ userId, date: day, cases: n }] : [];
  });
}
