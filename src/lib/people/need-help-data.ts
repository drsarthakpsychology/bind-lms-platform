import "server-only";
import { waitingOf } from "@/lib/cohorts/joining";
import { loadActivity } from "@/lib/analytics/activity";
import type { AdminNeedHelp, AdminNeedHelpStudent, NeedHelpReason } from "@/lib/app-api/contract-practise-admin";
import { loadBundle, mySessions, myVisits, opdTaking, summaryOf, todayOf, type Db } from "@/lib/clinic/data";
import { offlineDone, softAll } from "@/lib/clinic/papers/records";
import { endedCohortIds } from "@/lib/cohorts/ended";
import { taskDb, readTaskSettings } from "@/lib/course/assignment";
import { allRows, allRowsIn } from "@/lib/db/all-rows";
import { loadHiddenIds } from "@/lib/people/hidden-ids";
import { latest } from "@/lib/people/presence";
import { loadRoster, type RosterRow } from "@/lib/people/roster-data";
import { createAdminClient } from "@/lib/supabase/server";
import { assignmentsTag, attendanceNeeded, attendanceTag, casesBehind, casesTag, draftFor, lastMessaged, MESSAGED_DAYS, messagedLine, NEED_HELP_DRAFTS, quietTag, sortNeedHelp, type SentRow } from "./need-help";

/**
 * The list of students who need help. Who is on it: students of batches that
 * have not ended, once each, never deleted, blocked, expired, test or admin
 * accounts (the roster already leaves out most of these). A fixed number of
 * reads, plus one clinic read per running batch. Call only after the admin check.
 */
export async function loadNeedHelp(now: number = Date.now()): Promise<AdminNeedHelp> {
  const admin = createAdminClient();
  const [{ students, members, membersFailed, running }, activity, viewRes] = await Promise.all([
    runningStudents(now),
    loadActivity(),
    allRows<{ user_id: string; last_active_at: string | null }>(() => admin.from("student_last_activity").select("user_id, last_active_at").order("user_id")),
  ]);

  const unchecked: NeedHelpReason[] = [];
  if (membersFailed) unchecked.push("attendance", "cases", "assignments");

  const [clinic, unsent, wrote] = await Promise.all([
    clinicReasons(students, members, now).catch((e: unknown) => {
      console.error("need help: clinic", e instanceof Error ? e.message : e);
      unchecked.push("attendance", "cases");
      return new Map<string, Tags>();
    }),
    unsentAssignments(students, members, now).catch((e: unknown) => {
      console.error("need help: assignments", e instanceof Error ? e.message : e);
      unchecked.push("assignments");
      return new Map<string, number>();
    }),
    messages(students, now),
  ]);

  const seen = new Map(activity.rows.map((r) => [r.id, r.lastSeen]));
  const viewSeen = new Map((viewRes.data ?? []).map((r) => [r.user_id, r.last_active_at]));
  const out: AdminNeedHelpStudent[] = [];
  for (const s of students) {
    const tags: [NeedHelpReason, string | null][] = [
      ["attendance", clinic.get(s.id)?.attendance ?? null],
      ["quiet", quietTag(latest(s.lastSeen, seen.get(s.id), viewSeen.get(s.id)), s.createdAt, now)],
      ["cases", clinic.get(s.id)?.cases ?? null],
      ["assignments", assignmentsTag(unsent.get(s.id) ?? 0)],
    ];
    const reasons = tags.filter((t): t is [NeedHelpReason, string] => t[1] !== null).map(([key, label]) => ({ key, label }));
    if (!reasons.length) continue;
    out.push({ id: s.id, name: s.name, email: s.email, rollNumber: s.roll, cohorts: s.cohorts.filter((c) => running.has(c.id)).map((c) => c.name), reasons, ...(messagedLine(wrote.get(s.id), now) ? { messaged: messagedLine(wrote.get(s.id), now) } : {}), draft: draftFor(reasons) });
  }
  return { drafts: NEED_HELP_DRAFTS, students: sortNeedHelp(out), unchecked: [...new Set(unchecked)] };
}

/** When an admin last wrote to each student (Messages, by hand). Other notices carry no batch id. Never fails the list. */
async function messages(students: readonly RosterRow[], now: number): Promise<Map<string, string>> {
  try {
    const since = new Date(now - (MESSAGED_DAYS + 1) * 86_400_000).toISOString();
    const r = await allRows<SentRow>(() => createAdminClient().from("notifications").select("id, user_id, batch_id, created_at").not("batch_id", "is", null).not("sent_by", "is", null).is("credential_id", null).gte("created_at", since).order("id"));
    return r.error ? new Map() : lastMessaged(r.data ?? [], students.length);
  } catch {
    return new Map();
  }
}

/** Students of batches that have not ended, once each: never blocked, expired, hidden, or added ahead of their first day. */
export async function runningStudents(now: number): Promise<{ students: RosterRow[]; members: Member[]; membersFailed: boolean; running: Map<string, string> }> {
  const admin = createAdminClient();
  const [roster, hidden, ended, membersRes] = await Promise.all([
    loadRoster(),
    loadHiddenIds(),
    endedCohortIds(admin),
    allRows<Member>(() => admin.from("cohort_members").select("cohort_id, user_id, added_at").order("cohort_id").order("user_id")),
  ]);
  const running = new Map(roster.cohorts.filter((c) => !ended.has(c.id)).map((c) => [c.id, c.name]));
  // Someone added ahead has not started, so nothing is asked of them yet.
  const waiting = waitingOf(membersRes.data ?? [], now);
  const students = roster.rows.filter((r) => !hidden.has(r.id) && !waiting.has(r.id) && !r.blocked && r.account !== "locked" && r.account !== "expired" && r.cohorts.some((c) => running.has(c.id)));
  const ids = new Set(students.map((s) => s.id));
  return { students, members: (membersRes.data ?? []).filter((m) => ids.has(m.user_id) && running.has(m.cohort_id)), membersFailed: Boolean(membersRes.error), running };
}

export type Member = { cohort_id: string; user_id: string; added_at: string | null };
type Tags = { attendance: string | null; cases: string | null };

/**
 * Attendance and OPD cases. Each student is judged in one batch, the same one
 * their own clinic page and certificate use: the newest with a clinic.
 */
async function clinicReasons(students: readonly RosterRow[], members: readonly Member[], now: number): Promise<Map<string, Tags>> {
  const out = new Map<string, Tags>();
  const db = createAdminClient() as unknown as Db;
  const byCohort = await byClinicBatch(db, students, members);
  const today = todayOf(now);
  await Promise.all(
    [...byCohort].map(async ([cohortId, userIds]) => {
      const [b, taking, waiting] = await Promise.all([loadBundle(db, cohortId, undefined, { now }), opdTaking(db, cohortId), casesWaiting(db, cohortId)]);
      const past = b.sessions.filter((s) => s.date <= today);
      const needed = attendanceNeeded(b.settings);
      for (const id of userIds) {
        const percent = summaryOf(mySessions(b, id, past, now)).percent;
        let cases: string | null = null;
        if (!taking || taking.has(id)) {
          const quota = b.quotas.find((q) => q.user_id === id);
          const extra = b.extras.filter((e) => e.user_id === id).reduce((n, e) => n + e.count, 0);
          const done = b.logs.filter((l) => l.user_id === id && !l.absent).reduce((n, l) => n + l.cases, 0) + offlineDone(b.offline ?? [], id);
          cases = casesTag(casesBehind({ visits: myVisits(b, id, today), today, perVisit: b.settings.cases_per_visit, total: quota ? Math.max(0, (quota.base ?? 0) + extra) : null, done, waiting }));
        }
        out.set(id, { attendance: attendanceTag(percent, needed), cases });
      }
    }),
  );
  return out;
}

/** Each student in the one batch their clinic page uses: the newest with a clinic. */
export async function byClinicBatch(db: Db, students: readonly RosterRow[], members: readonly Member[]): Promise<Map<string, string[]>> {
  if (!members.length) return new Map();
  const cohortIds = [...new Set(members.map((m) => m.cohort_id))];
  const set = await allRows<{ cohort_id: string }>(() => db.from("clinic_opd_settings").select("cohort_id").in("cohort_id", cohortIds).order("cohort_id"));
  if (set.error) throw new Error(set.error.message);
  const withClinic = new Set((set.data ?? []).map((r) => r.cohort_id));
  const byCohort = new Map<string, string[]>();
  for (const s of students) {
    const mine = members.filter((m) => m.user_id === s.id && withClinic.has(m.cohort_id)).sort((a, b) => String(b.added_at ?? "").localeCompare(String(a.added_at ?? "")));
    if (mine[0]) byCohort.set(mine[0].cohort_id, [...(byCohort.get(mine[0].cohort_id) ?? []), s.id]);
  }
  return byCohort;
}

/** OPD days whose case paper is sent and waiting for the admin: the student has done their part. Quiet before that database step. */
async function casesWaiting(db: Db, cohortId: string): Promise<Set<string>> {
  const papers = await softAll<{ case_id: string }>(() => db.from("clinic_case_papers").select("id, case_id").eq("cohort_id", cohortId).in("status", ["submitted", "under_review"]).order("id"));
  if (!papers?.length) return new Set();
  const want = new Set(papers.map((p) => p.case_id));
  const records = await softAll<{ id: string; assignment_id: string | null }>(() => db.from("clinic_case_records").select("id, assignment_id").eq("cohort_id", cohortId).eq("source", "opd").order("id"));
  return new Set((records ?? []).filter((r) => want.has(r.id) && r.assignment_id).map((r) => r.assignment_id as string));
}

/** How many must-do assignments each student is late with. */
async function unsentAssignments(students: readonly RosterRow[], members: readonly Member[], now: number): Promise<Map<string, number>> {
  const all = await assignmentsDue(students, members, null, new Date(now).toISOString());
  return new Map([...all].filter(([, x]) => x.due > x.sent).map(([u, x]) => [u, x.due - x.sent]));
}

/**
 * The must-do assignments of each student whose due time fell between `from` and `before`, and how
 * many are sent: published, on a lecture shared with their batch (they joined before the due time) or given to them.
 */
export async function assignmentsDue(students: readonly RosterRow[], members: readonly Member[], from: string | null, before: string): Promise<Map<string, { due: number; sent: number }>> {
  const out = new Map<string, { due: number; sent: number }>();
  if (!students.length) return out;
  const db = await taskDb();
  const fail = <T,>(r: { data: T[] | null; error: { message?: string } | null }): T[] => {
    if (r.error) throw new Error(r.error.message ?? "read failed");
    return r.data ?? [];
  };
  const due = fail(await allRows<{ id: string; lesson_id: string; due_at: string }>(() => {
    const q = db.from("assignments").select("id, lesson_id, due_at").eq("is_published", true).lt("due_at", before);
    return (from ? q.gte("due_at", from) : q).order("id");
  }));
  if (!due.length) return out;
  const lessonIds = due.map((a) => a.lesson_id);
  const [lessons, courses, links, grants, subs, settings] = await Promise.all([
    allRowsIn<{ id: string; course_id: string; status: string | null }>(lessonIds, (part) => db.from("lessons").select("id, course_id, status").in("id", part).order("id")).then(fail),
    allRows<{ id: string; is_published: boolean | null }>(() => db.from("courses").select("id, is_published").order("id")).then(fail),
    allRowsIn<{ lesson_id: string; cohort_id: string }>(lessonIds, (part) => db.from("lesson_cohorts").select("lesson_id, cohort_id").in("lesson_id", part).order("lesson_id").order("cohort_id")).then(fail),
    allRowsIn<{ lesson_id: string; user_id: string }>(lessonIds, (part) => db.from("lesson_grants").select("lesson_id, user_id").in("lesson_id", part).order("lesson_id").order("user_id")).then(fail),
    allRowsIn<{ assignment_id: string; user_id: string }>(due.map((a) => a.id), (part) => db.from("submissions").select("assignment_id, user_id").in("assignment_id", part).order("assignment_id").order("user_id")).then(fail),
    readTaskSettings(db, due.map((a) => a.id)),
  ]);
  const published = new Set(courses.filter((c) => c.is_published).map((c) => c.id));
  // Hidden lectures and ones still locked ("live") ask nothing of anyone.
  const open = new Set(lessons.filter((l) => l.status !== "hidden" && l.status !== "live" && published.has(l.course_id)).map((l) => l.id));
  const sent = new Set(subs.map((s) => `${s.assignment_id}|${s.user_id}`));
  for (const s of students) {
    const mine = members.filter((m) => m.user_id === s.id);
    const n = { due: 0, sent: 0 };
    for (const a of due) {
      if (!open.has(a.lesson_id) || settings.get(a.id)?.required === false) continue;
      const dueAt = Date.parse(a.due_at);
      const held =
        links.some((l) => l.lesson_id === a.lesson_id && mine.some((m) => m.cohort_id === l.cohort_id && (!m.added_at || Date.parse(m.added_at) <= dueAt))) ||
        grants.some((g) => g.lesson_id === a.lesson_id && g.user_id === s.id);
      if (!held) continue;
      n.due++;
      if (sent.has(`${a.id}|${s.id}`)) n.sent++;
    }
    if (n.due) out.set(s.id, n);
  }
  return out;
}
