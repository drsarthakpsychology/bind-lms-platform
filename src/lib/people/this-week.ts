import "server-only";
import type { ThisWeek, ThisWeekLine, ThisWeekPerson } from "@/lib/app-api/contract-practise-admin";
import { loadBundle, mySessions, myVisits, opdToMark, todayOf, type Bundle, type Db } from "@/lib/clinic/data";
import { needsDay } from "@/lib/clinic/needs-day";
import { waitingRequests } from "@/lib/clinic/requests-count";
import { countSession } from "@/lib/clinic/attendance";
import { isOpdKind } from "@/lib/clinic/scannable";
import { addDays, mondayOf } from "@/lib/clinic/time";
import { unansweredDoubtCount } from "@/lib/doubts/data";
import { createAdminClient } from "@/lib/supabase/server";
import { assignmentsDue, byClinicBatch, loadNeedHelp, runningStudents } from "./need-help-data";

/**
 * "This week" (owner's question: how did the week go?): six lines over the running batches, each with
 * the names behind it and the week before beside it. The same rules as the pages they come from:
 * attendance.ts countSession, cases.ts visits, the assignments of need-help-data.ts. No charts.
 * Call only after the admin check.
 */
export const MAX_WEEKS_BACK = 26;

type Tally = { classCame: number; classCounted: number; opdCame: number; opdDue: number; cases: number };
type Names = Record<"class" | "opd" | "cases" | "work", ThisWeekPerson[]>;
const empty = (): Tally => ({ classCame: 0, classCounted: 0, opdCame: 0, opdDue: 0, cases: 0 });
const s = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : null);

/** One student's week: classes counted, OPD days decided, cases accepted. A day not decided yet is in no count. */
function weekOf(b: Bundle, userId: string, from: string, to: string, now: number): Tally & { missed: number; waits: number } {
  const t = { ...empty(), missed: 0, waits: 0 };
  const sessions = b.sessions.filter((x) => x.date >= from && x.date <= to && x.date <= todayOf(now) && !isOpdKind(x.kind));
  for (const x of mySessions(b, userId, sessions, now)) {
    const c = countSession({ status: x.my.status, required: x.required, minutes: x.my.minutes, late: x.my.late, earlyLeaveAt: x.my.earlyLeaveAt, online: x.my.online });
    if (!c?.inPercent) continue;
    t.classCounted++;
    if (c.came) t.classCame++;
    else t.missed++;
  }
  const here = new Set(b.att.filter((a) => a.user_id === userId && a.in_at).map((a) => a.session_id));
  for (const v of myVisits(b, userId, todayOf(now))) {
    if (v.date < from || v.date > to || v.date > todayOf(now) || v.state === "on_leave") continue;
    if (v.log && !v.log.absent) t.cases += v.log.cases;
    const came = Boolean(v.sessionId && here.has(v.sessionId)) || v.state === "done";
    if (came || v.state === "absent") t.opdDue++;
    else if (v.date < todayOf(now) || v.sent) t.waits++;
    if (came) t.opdCame++;
  }
  return t;
}

export async function loadThisWeek(backIn = 0, now: number = Date.now()): Promise<ThisWeek> {
  const back = Math.min(MAX_WEEKS_BACK, Math.max(0, Math.trunc(backIn) || 0));
  const from = addDays(mondayOf(todayOf(now)), -7 * back);
  const to = addDays(from, 6);
  const before = addDays(from, -7);
  const failed: string[] = [];
  const db = createAdminClient() as unknown as Db;
  const { students, members, running } = await runningStudents(now);
  const nameOf = new Map(students.map((x) => [x.id, x.name]));
  const soft = async <T,>(label: string, p: Promise<T>): Promise<T | null> =>
    p.catch((e: unknown) => {
      console.error("this week:", label, e instanceof Error ? e.message : e);
      failed.push(label);
      return null;
    });

  const week = empty();
  const last = empty();
  const names: Names = { class: [], opd: [], cases: [], work: [] };
  let toMark = 0;
  let owed = 0;
  const clinic = await soft(
    "Classes and OPD",
    byClinicBatch(db, students, members).then((batches) =>
      Promise.all(
        [...batches].map(async ([cohortId, ids]) => {
          const b = await loadBundle(db, cohortId, undefined, { now });
          for (const id of ids) {
            const name = nameOf.get(id) ?? "Student";
            const w = weekOf(b, id, from, to, now);
            const p = weekOf(b, id, before, addDays(before, 6), now);
            for (const k of ["classCame", "classCounted", "opdCame", "opdDue", "cases"] as const) {
              week[k] += w[k];
              last[k] += p[k];
            }
            if (w.missed) names.class.push({ userId: id, name, note: `Missed ${s(w.missed, "class", "classes")}` });
            if (w.opdDue > w.opdCame) names.opd.push({ userId: id, name, note: "Absent" });
            else if (w.waits) names.opd.push({ userId: id, name, note: "Not approved yet" });
            if (w.cases) names.cases.push({ userId: id, name, note: s(w.cases, "case") });
          }
          if (!back) {
            toMark += opdToMark(b, ids, now).reduce((n, x) => n + x.count, 0);
            owed += (await needsDay(db, cohortId, ids.map((userId) => ({ userId, name: null })), todayOf(now))).length;
          }
        }),
      ),
    ),
  );

  const at = (date: string) => `${date}T00:00:00+05:30`;
  const until = (end: string) => new Date(Math.min(now, Date.parse(at(end)))).toISOString();
  const [work, workLast, help, requests, doubts] = await Promise.all([
    soft("Assignments", assignmentsDue(students, members, new Date(at(from)).toISOString(), until(addDays(to, 1)))),
    soft("Assignments last week", assignmentsDue(students, members, new Date(at(before)).toISOString(), until(from))),
    back ? null : soft("Students who need help", loadNeedHelp(now)),
    back ? null : soft("Requests", Promise.all([...running.keys()].map((id) => waitingRequests(db, id))).then((n) => n.reduce((a, x) => a + x, 0))),
    back ? null : soft("Doubts", unansweredDoubtCount()),
  ]);
  const sum = (m: typeof work) => [...(m?.values() ?? [])].reduce((a, x) => ({ due: a.due + x.due, sent: a.sent + x.sent }), { due: 0, sent: 0 });
  for (const [id, x] of work ?? []) if (x.due > x.sent) names.work.push({ userId: id, name: nameOf.get(id) ?? "Student", note: `${x.due - x.sent} not sent` });
  const w = sum(work);
  const wl = sum(workLast);

  const lines: ThisWeekLine[] = [];
  const add = (key: ThisWeekLine["key"], label: string, value: string, was: string | null, people: ThisWeekPerson[]) => lines.push({ key, label, value, ...(was ? { was: `Week before: ${was}` } : {}), people: [...people].sort((a, b) => a.name.localeCompare(b.name)) });
  if (clinic) {
    add("class", "Came to class", pct(week.classCame, week.classCounted) ?? "No classes", pct(last.classCame, last.classCounted), names.class);
    add("opd", "Came to OPD", week.opdDue ? `${week.opdCame} of ${week.opdDue}` : "None yet", last.opdDue ? `${last.opdCame} of ${last.opdDue}` : null, names.opd);
    add("cases", "OPD cases accepted", String(week.cases), last.cases ? String(last.cases) : null, names.cases);
  }
  if (work) add("work", "Assignments sent", w.due ? `${w.sent} of ${w.due}` : "None due", wl.due ? `${wl.sent} of ${wl.due}` : null, names.work);
  if (help) add("help", "Students who need help now", String(help.students.length), null, help.students.map((x) => ({ userId: x.id, name: x.name, note: x.reasons.map((r) => r.label).join(". ") })));
  if (!back && (clinic || requests !== null || doubts !== null)) add("waiting", "Still waiting for you", String(toMark + owed + (requests ?? 0) + (doubts ?? 0)), null, []);
  return { back, from, to, lines, failed };
}
