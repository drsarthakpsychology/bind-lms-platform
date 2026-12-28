import "server-only";
import type { ClinicMySession, ClinicVisit, CourseRecord } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { CERTIFICATE_PASS_PCT, certificateFromStudy } from "@/lib/achievements/certificate";
import { allRows } from "@/lib/db/all-rows";
import { normalise } from "@/lib/learn/engine";
import { loadBundle, mySessions, myVisits, quotaFor, studentCohort, summaryOf, todayOf, type Db } from "@/lib/clinic/data";
import { localDate } from "@/lib/clinic/time";
import { currentFirst } from "@/lib/cohorts/joining";

/**
 * The one page record: what one student did on the course, from saved rows
 * only. Nothing is estimated: OPD cases are the ones logged or entered, never
 * the ones a visit is expected to bring. Only counts are read out of OPD, so
 * a patient's detail (a note, a label, a paper) can never reach it.
 *
 * A part that is not switched on, or has nothing saved, is null. A part that
 * could not be read fails the whole record: a wrong zero must never be signed.
 */

type Rows<T> = { data: T | null; error: { code?: string; message?: string } | null };

function read<T>(r: Rows<T>, empty: T): T {
  if (r.error) {
    console.error("course record:", r.error.code, r.error.message);
    throw new ApiFail("server_error", "Could not make the record just now. Try again.");
  }
  return r.data ?? empty;
}

/** A clinic read, or null while the clinic tables are not there. */
async function clinicPart<T>(fn: () => Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof ApiFail && e.code === "unavailable") return null;
    throw e;
  }
}

/**
 * Hours from the attendance record: the time between coming in and leaving,
 * in minutes, for OPD days and for classes. `open`: days they came to with no
 * leaving time or no attendance mark, so the hours are not complete.
 */
export type RecordedHours = { opd: number; classes: number; open: number };

/** Exported for its test. */
export function recordedHours(sessions: readonly ClinicMySession[], visits: readonly ClinicVisit[]): RecordedHours {
  const out: RecordedHours = { opd: 0, classes: 0, open: 0 };
  for (const s of sessions) {
    if (!["present", "late", "in", "no_scan_out"].includes(s.my.status)) continue;
    if (s.my.minutes === null) out.open++;
    else out[s.batch ? "opd" : "classes"] += s.my.minutes;
  }
  // Cases sent for an OPD day that nobody marked: they were there, and no time is saved.
  const marked = new Set(sessions.filter((s) => s.my.inAt).map((s) => s.id));
  out.open += visits.filter((v) => v.log && !v.log.absent && !(v.sessionId && marked.has(v.sessionId))).length;
  return out;
}

export async function loadCourseRecord(db: Db, userId: string, now: number): Promise<CourseRecord> {
  return (await loadRecordAndHours(db, userId, now)).record;
}

/** The record, and the hours for the internship letter (null: no attendance is kept for them). */
export async function loadRecordAndHours(db: Db, userId: string, now: number): Promise<{ record: CourseRecord; hours: RecordedHours | null }> {
  const profile = read(await (db.from("profiles").select("id, name, roll_number").eq("id", userId).maybeSingle() as PromiseLike<Rows<{ name: string | null; roll_number: string | null } | null>>), null);
  if (!profile) throw new ApiFail("not_found", "Student not found.");
  const today = todayOf(now);

  const [clinic, details, learn, subs, events, comps] = await Promise.all([
    clinicPart(async () => {
      const c = await studentCohort(db, userId);
      return c ? { ...c, b: await loadBundle(db, c.cohortId, userId, { now }) } : null;
    }),
    db.from("student_details").select("full_name").eq("user_id", userId).maybeSingle() as PromiseLike<Rows<{ full_name: string | null } | null>>,
    db.from("learn_progress").select("state").eq("user_id", userId).maybeSingle() as PromiseLike<Rows<{ state: unknown } | null>>,
    allRows<{ status: string | null }>(() => db.from("submissions").select("id, status").eq("user_id", userId).order("id")),
    allRows<{ competency_id: string }>(() => db.from("competency_events").select("id, competency_id").eq("user_id", userId).order("id")),
    db.from("competencies").select("id, name") as PromiseLike<Rows<{ id: string; name: string }[]>>,
  ]);

  // The batch: the one the clinic pages use, else the newest one they are in.
  let cohortId = clinic?.cohortId ?? null;
  let joined = clinic?.joinedOn ?? null;
  if (!cohortId) {
    const mine = read(await (db.from("cohort_members").select("cohort_id, added_at").eq("user_id", userId) as PromiseLike<Rows<{ cohort_id: string; added_at: string | null }[]>>), []);
    const newest = currentFirst(mine, now)[0];
    cohortId = newest?.cohort_id ?? null;
    joined = newest?.added_at ? localDate(Date.parse(newest.added_at)) : null;
  }
  const cohort = cohortId
    ? read(await (db.from("cohorts").select("*").eq("id", cohortId).maybeSingle() as PromiseLike<Rows<{ name: string | null; starts_on?: string | null; ends_on?: string | null; completed_at?: string | null } | null>>), null)
    : null;

  let cases: CourseRecord["cases"] = null;
  let attendance: CourseRecord["attendance"] = null;
  let hours: RecordedHours | null = null;
  if (clinic) {
    const { b } = clinic;
    const visits = myVisits(b, userId, today);
    const past = mySessions(b, userId, b.sessions.filter((x) => x.date <= today), now);
    hours = recordedHours(past, visits);
    // Cases logged for a day that is no longer in their plan: time in the OPD with no times saved.
    const planned = new Set(visits.map((v) => v.assignmentId));
    hours.open += b.logs.filter((l) => l.user_id === userId && !l.absent && !planned.has(l.assignment_id)).length;
    const q = quotaFor(b, userId, visits);
    const { done } = q;
    if (q.total > 0 || done > 0) cases = { done, base: q.base, extra: Math.max(0, q.total - q.base) };
    const s = summaryOf(past, b.sessionsOnly);
    if (s.percent !== null) attendance = { percent: s.percent, came: s.countedPresent, counted: s.counted };
  }

  const sent = read(subs as Rows<{ status: string | null }[]>, []);
  const certs = certificateFromStudy(normalise(read(await learn, null)?.state ?? null).study);
  const names = new Map(read(await comps, []).map((c) => [c.id, c.name]));
  const times = new Map<string, number>();
  for (const e of read(events as Rows<{ competency_id: string }[]>, [])) {
    const name = names.get(e.competency_id);
    if (name) times.set(name, (times.get(name) ?? 0) + 1);
  }
  const full = (await details).data?.full_name?.trim();

  const record: CourseRecord = {
    v: 1,
    name: profile.name?.trim() || full || "Student",
    roll: profile.roll_number?.trim() || null,
    batch: cohort?.name?.trim() || null,
    // Their own first day when they joined after the batch began.
    from: [cohort?.starts_on, joined].filter((d): d is string => Boolean(d)).sort().at(-1) ?? null,
    to: cohort?.ends_on ?? (cohort?.completed_at ? localDate(Date.parse(cohort.completed_at)) : null),
    cases,
    attendance,
    assignments: sent.length ? { sent: sent.length, accepted: sent.filter((s) => s.status === "approved").length } : null,
    tests: certs.passed.length ? { passed: certs.passed.map((m) => m.title), total: certs.total, passMark: CERTIFICATE_PASS_PCT } : null,
    skills: [...times].map(([name, n]) => ({ name, times: n })).sort((a, b) => b.times - a.times || a.name.localeCompare(b.name)),
    madeOn: today,
  };
  return { record, hours };
}
