import "server-only";
import type { OpdDaySettings } from "@/lib/app-api/contract-day";
import { isEnded } from "@/lib/cohorts/ended";
import { batchIdFor, sendNotifications } from "@/lib/notify/send";
import { isTestCohort } from "@/lib/test-mode/rules";
import { cohortStudents, fetchAll, must, todayOf, type Db } from "./data";
import { daySettings, dayStepMissing, type DayRes } from "./day-settings";
import { fmtDay } from "./opd-day-memory";
import { lateCards, missingPapers, reminderBatch } from "./papers-missing";
import { reachableStudent, type AccountLite } from "./papers/records";
import { dueToday } from "./reflections";
import { PAUSED_WARN, pausedDaysOf } from "./student-left";
import { addDays, localTime } from "./time";

/**
 * What happens by the clock around an OPD day (task clinic-reminders, every 10
 * minutes): papers missing, the last day of a reflection, a paused student's
 * coming OPD. Each notice has a once-only key, so a repeat or two clocks at the
 * same moment send nothing twice, and a moment that has passed is not sent.
 * Quiet before 2026_12_26_server_day.sql; papers and reflections only where
 * their switch is on. Test and ended batches are left out.
 */
const DAY = { from: "10:00", until: "13:00" };
const EVENING = { from: "18:00", until: "21:30" };

export type DayClockReport = { ok: boolean; papers: number; cards: number; reflections: number; paused: number; note?: string; errors: string[] };
type Send = typeof sendNotifications;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);
const names = (l: readonly (string | null)[]) => {
  const n = [...new Set(l.map((x) => x?.trim() || "A student"))];
  return n.length > 4 ? `${n.slice(0, 3).join(", ")} and ${n.length - 3} more` : n.length < 2 ? (n[0] ?? "") : `${n.slice(0, -1).join(", ")} and ${n.at(-1)}`;
};

export async function runDayClock(db: Db, now: number, send: Send = sendNotifications): Promise<DayClockReport> {
  const out: DayClockReport = { ok: true, papers: 0, cards: 0, reflections: 0, paused: 0, errors: [] };
  const t = localTime(now);
  const inside = (w: { from: string; until: string }) => t >= w.from && t < w.until;
  const [day, evening] = [inside(DAY), inside(EVENING)];
  if (!day && !evening) return out;
  if (dayStepMissing(((await db.from("clinic_opd_settings").select("reflections_on").limit(1)) as DayRes<unknown>).error)) return { ...out, note: "reflections and OPD info are not switched on yet" };

  const cohorts = (await fetchAll<{ id: string; name?: string | null; is_test?: boolean | null; status?: string | null; completed_at?: string | null; reopened_at?: string | null }>(() => db.from("cohorts").select("*").order("id"))).filter((c) => !isTestCohort(c) && !isEnded(c));
  const admins = day ? must((await db.from("profiles").select("id, status, is_test").eq("role", "admin")) as DayRes<{ id: string; status: string | null; is_test?: boolean | null }[]>, []).filter((p) => p.status !== "blocked" && p.is_test !== true).map((p) => p.id) : [];
  const say = async (key: string, userIds: string[], title: string, html: string, more: { alsoEmail?: true; type?: "nudge" } = {}) => {
    if (!userIds.length) return 0;
    const r = await send({ userIds, title, html, sentBy: null, batchId: batchIdFor(key), ...more });
    if (r.error) out.errors.push(r.error);
    return r.created;
  };

  for (const c of cohorts) {
    try {
      const s = await daySettings(db, c.id);
      if (day) {
        if (s.papersAuto) await papersOf(db, c.id, s, now, send, admins, say, out);
        for (const p of await pausedDaysOf(db, c.id, PAUSED_WARN, now)) {
          if (p.inDays !== PAUSED_WARN) continue;
          out.paused += await say(`opd-paused:${c.id}:${p.userId}:${p.date}`, admins, `${p.name?.trim() || "A student"} is paused and has an OPD on ${fmtDay(p.date)}`, `<p>Resume them, or give the seat to someone else.</p><p><a href="/admin/clinic/opd-board?cohort=${c.id}">Open OPD</a></p>`);
        }
      }
      if (evening && s.reflections) {
        const due = await dueToday(db, c.id, { days: s.reflectionDays, from: s.reflectionsFrom }, now);
        const ok = due.length ? await reachable(db, c.id, now) : new Set<string>();
        for (const d of due) if (ok.has(d.userId)) out.reflections += await say(`opd-reflection:${c.id}:${d.userId}:${d.date}`, [d.userId], "Write your reflection today", `<p>Today is the last day for your ${d.cases === 1 ? "case" : `${d.cases} cases`} of ${fmtDay(d.date)}.</p>`);
      }
    } catch (e) {
      out.errors.push(`${c.id}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return { ...out, ok: !out.errors.length };
}

/** Real students of the batch who can be written to now. */
async function reachable(db: Db, cohortId: string, now: number): Promise<Set<string>> {
  const ids = (await cohortStudents(db, cohortId)).map((p) => p.userId);
  const rows = ids.length ? must((await db.from("profiles").select("*").in("id", ids)) as DayRes<(AccountLite & { id: string })[]>, []) : [];
  return new Set(rows.filter((p) => reachableStudent(p, now)).map((p) => p.id));
}

async function papersOf(db: Db, cohortId: string, s: OpdDaySettings, now: number, send: Send, admins: string[], say: (key: string, userIds: string[], title: string, html: string) => Promise<number>, out: DayClockReport): Promise<void> {
  const today = todayOf(now);
  // Cheap first: nobody had an OPD on or before the message day since the switch, so there is nothing to ask.
  const some = must((await db.from("clinic_opd_assignments").select("id").eq("cohort_id", cohortId).eq("state", "published").gte("date", s.papersFrom!).lte("date", addDays(today, -s.papersMessageDay)).limit(1)) as DayRes<{ id: string }[]>, []);
  if (!some.length) return;
  const due = (await missingPapers(db, cohortId, s, s.papersMessageDay, now)).filter((m) => m.daysAgo === s.papersMessageDay && !m.wait);
  const ok = due.length ? await reachable(db, cohortId, now) : new Set<string>();
  for (const m of due) {
    if (!ok.has(m.person.userId)) continue;
    // Its own key, so the card can say when they were reminded.
    const r = await send({ userIds: [m.person.userId], title: "Send your OPD cases", html: `<p>Your cases of ${fmtDay(m.visit.date)} are not here yet. Send one PDF for each case. If you got no case, say so on the same page. If you could not come, write to the admin.</p><p><a href="https://vibhapsychology.com/opd?view=papers">Send my cases</a></p>`, type: "nudge", sentBy: null, alsoEmail: true, batchId: reminderBatch(m.visit.assignmentId) });
    if (r.error) out.errors.push(r.error);
    out.papers += r.created;
  }
  // One notice for the batch on the day new cards appear: the card day itself, or the day after the extra days he gave.
  const fresh = (await lateCards(db, cohortId, s, now)).filter((m) => (m.wait?.more_until ? addDays(m.wait.more_until, 1) === today : m.daysAgo === s.papersCardDay));
  if (fresh.length) {
    const n = new Set(fresh.map((m) => m.person.userId)).size;
    out.cards += await say(`opd-papers-card:${cohortId}:${today}`, admins, `${n} ${n === 1 ? "student has" : "students have"} not sent OPD cases`, `<p>${esc(names(fresh.map((m) => m.person.name)))}. Give more days, or decide what the day counts as.</p><p><a href="/admin/clinic/opd-board/papers?cohort=${cohortId}">Open OPD</a></p>`);
  }
}
