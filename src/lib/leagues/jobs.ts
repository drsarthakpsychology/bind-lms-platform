import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { istToday } from "@/lib/practice/streaks";
import { batchIdFor, sendNotifications } from "@/lib/notify/send";
import { endedCohortIds } from "@/lib/cohorts/ended";
import { isTestCohort } from "@/lib/test-mode/rules";
import { awardEligibleBadges, ensureBadgeCatalog } from "@/lib/achievements/server";
import { issueMeritCertificate, meritAchievement } from "@/lib/achievements/merit";
import { readPoints } from "@/lib/points/data";
import { keepWeeklyPoints } from "@/lib/points/keep";
import type { Weeks } from "@/lib/points/rules";
import { loadStudents, type Student } from "./data";
import { meritWinners, monthTitle } from "./monthly";
import { monthClosesOn, monthLabel, monthOf, nextMonth, previousMonth, previousWeek, weekOf, weekdayIndex } from "./week";

/**
 * The scheduled jobs behind points:
 * - runStandingJob (Mon + Thu 19:00 IST): keeps the weekly totals, on Mondays
 *   sends each student who had points last week one short note, and awards any
 *   milestones now earned.
 * - runMonthlyJob (every day from the 1st to the 7th): merit certificate
 *   drafts and the "First in Dec 2026" title for the month that just ended,
 *   running batches only. A week belongs to the month its Monday is in, so
 *   the winners are chosen from the first Monday on, once, and then kept.
 * Every step is safe to run again: nothing is ever sent or given twice.
 */

type Admin = ReturnType<typeof createAdminClient>;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Run `fn` over items a few at a time. One item failing never stops the
 * others, but every failure is returned (up to 20 distinct messages) so the
 * job can report it instead of hiding it.
 */
export async function inChunks<T>(items: readonly T[], size: number, fn: (x: T) => Promise<unknown>): Promise<string[]> {
  const errors: string[] = [];
  for (let i = 0; i < items.length; i += size) {
    await Promise.all(
      items.slice(i, i + size).map((x) =>
        fn(x).catch((e: unknown) => {
          const m = e instanceof Error ? e.message : String(e);
          if (errors.length < 20 && !errors.includes(m)) errors.push(m);
        }),
      ),
    );
  }
  return errors;
}

/** The job's reads: an outage throws, it never reads as empty. */
const STRICT = { strict: true } as const;

/** Added to the errors when the job stops before saving anything further. */
const STOPPED = "stopped early: nothing more was saved, run the job again";

export type StandingReport = { week: string; monday: boolean; students: number; notified: number; kept: number; badges: number; catalog: number; errors: string[] };

/** Students whose every batch is marked ended: no automatic notice goes to them. */
async function endedOnly(admin: Admin, students: readonly Student[]): Promise<Set<string>> {
  const ended = await endedCohortIds(admin, [...new Set(students.flatMap((s) => s.cohortIds ?? []))]);
  return new Set(students.filter((s) => s.cohortIds?.length && s.cohortIds.every((c) => ended.has(c))).map((s) => s.id));
}

/** Monday's note: last week in one line. No place, no comparison with anyone. */
export function mondayNote(last: number, before: number): { title: string; body: string } {
  const up = before > 0 && last > before ? ` That is ${last - before} more than the week before.` : "";
  return { title: `Last week: ${last} ${last === 1 ? "point" : "points"}`, body: `Well done.${up} A new week has started, and everyone is at zero.` };
}

export async function runStandingJob(now: Date = new Date(), opts: { notify?: boolean } = {}): Promise<StandingReport> {
  const admin = createAdminClient();
  const today = istToday(now);
  const week = weekOf(today);
  const monday = weekdayIndex(today) === 0;
  const errors: string[] = [];
  const report: StandingReport = { week, monday, students: 0, notified: 0, kept: 0, badges: 0, catalog: 0, errors };

  const cat = await ensureBadgeCatalog(admin).catch((e) => ({ added: 0, error: String(e) }));
  report.catalog = cat.added;
  if (cat.error) errors.push(`badges: ${cat.error}`);

  // 1. Students and points. Either read failing stops the job: nobody is told a number worked out from half the records.
  let students: Student[];
  let weeks: Weeks;
  try {
    students = await loadStudents(admin, STRICT);
    weeks = (await readPoints(admin, now)).weeks;
  } catch (e) {
    errors.push(e instanceof Error ? e.message : String(e), STOPPED);
    return report;
  }
  report.students = students.length;
  if (!students.length) {
    errors.push("students: none could be read", STOPPED);
    return report;
  }

  // 2. The kept weekly totals (also every ten minutes with the reminders).
  const kept = await keepWeeklyPoints(admin, now).catch((e: unknown) => ({ ok: false, rows: 0, note: e instanceof Error ? e.message : String(e) }));
  report.kept = kept.rows;
  if (!kept.ok && kept.note) errors.push(`weekly points: ${kept.note}`);

  const last = previousWeek(week);
  const points = (w: string, id: string) => weeks.get(w)?.get(id)?.total ?? 0;

  // 3. Mondays: one short note under the bell, once per student per day however often the job runs.
  if (monday && opts.notify !== false) {
    const batchId = batchIdFor(`standing:${today}`);
    const quiet = await endedOnly(admin, students);
    const failed = await inChunks(students.filter((s) => points(last, s.id) > 0 && !quiet.has(s.id)), 8, async (s) => {
      const note = mondayNote(points(last, s.id), points(previousWeek(last), s.id));
      const res = await sendNotifications({ userIds: [s.id], title: note.title, html: `<p>${esc(note.body)}</p><p><a href="/leaderboard">See the leaderboard</a></p>`, type: "message", sentBy: null, alsoEmail: false, batchId, link: "/leaderboard" });
      if (!res.error) {
        if (res.created) report.notified++;
      } else if (!errors.includes(res.error)) errors.push(res.error);
    });
    for (const e of failed) errors.push(`notify: ${e}`);
  }

  // 4. Milestones now earned (days in a row, duels, cases), for whoever did something lately.
  const active = students.filter((s) => points(week, s.id) > 0 || points(last, s.id) > 0).map((s) => s.id);
  const badgeErrors = await inChunks(active, 5, async (id) => {
    const r = await awardEligibleBadges(admin, id, null);
    report.badges += r.awarded;
  });
  for (const e of badgeErrors) errors.push(`badges: ${e}`);

  return report;
}

/** Points of the weeks whose Monday falls in the month. */
export function monthPoints(weeks: Weeks, month: string): Map<string, number> {
  const out = new Map<string, number>();
  for (const [week, people] of weeks) if (week >= month && week < nextMonth(month)) for (const [id, p] of people) out.set(id, (out.get(id) ?? 0) + p.total);
  return out;
}

export type MonthlyReport = { month: string; certificates: number; titles: number; errors: string[]; /** Why this run did nothing. */ skipped?: string };

type Winner = { id: string; place: number; points: number; cohort: string };
/** What was decided for a month (admin_settings, server only). The winners never change once saved. */
type MonthDecision = { winners: Winner[]; startedAt: string | null; doneAt: string | null };
export const monthKey = (month: string) => `monthly_awards:${month.slice(0, 7)}`;
/** A run that began less than this ago may still be working (a run stops after 5 minutes). */
const BUSY_MS = 10 * 60_000;

/** The first three of each running batch, from reads that all finished. Throws otherwise. */
async function chooseWinners(admin: Admin, students: readonly Student[], month: string, now: Date): Promise<Winner[]> {
  const mp = monthPoints((await readPoints(admin, now)).weeks, month);
  const all = await admin.from("cohorts").select("*");
  if (all.error) throw new Error(`cohorts: ${all.error.message}`);
  const rows = (all.data ?? []) as { id: string; name?: string | null; is_test?: boolean | null }[];
  const ended = await endedCohortIds(admin, rows.map((c) => c.id));
  const running = new Map(rows.filter((c) => !ended.has(c.id) && !isTestCohort(c)).map((c) => [c.id, c.name || "their cohort"]));
  const memberIds = new Map<string, string[]>();
  for (const s of students) for (const c of s.cohortIds) if (running.has(c)) memberIds.set(c, [...(memberIds.get(c) ?? []), s.id]);
  return [...meritWinners(memberIds, mp)].map(([id, w]) => ({ id, place: w.place, points: w.points, cohort: running.get(w.cohortId)! }));
}

/**
 * Merit certificate drafts and the title for the month before `now`. Before
 * the month's last week is over it does nothing and says so. The winners are
 * saved first: a run that stopped half way is finished with the same people,
 * and a run after a finished one changes nothing.
 */
export async function runMonthlyJob(now: Date = new Date()): Promise<MonthlyReport> {
  const admin = createAdminClient();
  const today = istToday(now);
  const month = previousMonth(monthOf(today));
  const label = monthLabel(month);
  const errors: string[] = [];
  const report: MonthlyReport = { month, certificates: 0, titles: 0, errors };
  const skip = (why: string): MonthlyReport => ({ ...report, skipped: why });

  const closes = monthClosesOn(month);
  if (today < closes) return skip(`the last week of ${label} is not over, winners are chosen from ${closes}`);

  const key = monthKey(month);
  const at = now.toISOString();
  let students: Student[];
  let decision: MonthDecision;
  try {
    const kept = await admin.from("admin_settings").select("value, updated_at").eq("key", key).maybeSingle();
    if (kept.error) throw new Error(`the saved winners: ${kept.error.message}`);
    const before = (kept.data?.value ?? null) as MonthDecision | null;
    if (before?.doneAt) return skip(`${label} is already done`);
    if (before?.startedAt && now.getTime() - Date.parse(before.startedAt) < BUSY_MS) return skip(`another run is working on ${label}`);
    // Certificates and titles are given for good, so nothing is decided from a read that did not finish.
    students = await loadStudents(admin, STRICT);
    if (before) {
      decision = { ...before, startedAt: at };
      const mine = await admin.from("admin_settings").update({ value: decision, updated_at: at }).eq("key", key).eq("updated_at", kept.data!.updated_at as string).select("key");
      if (mine.error) throw new Error(`the saved winners: ${mine.error.message}`);
      if (!mine.data?.length) return skip(`another run is working on ${label}`);
    } else {
      decision = { winners: await chooseWinners(admin, students, month, now), startedAt: at, doneAt: null };
      const made = await admin.from("admin_settings").insert({ key, value: decision, updated_at: at });
      if (made.error?.code === "23505") return skip(`another run is working on ${label}`);
      if (made.error) throw new Error(`the saved winners: ${made.error.message}`);
    }
  } catch (e) {
    errors.push(`monthly: ${e instanceof Error ? e.message : String(e)}`, STOPPED);
    return report;
  }
  const by = new Map(students.map((s) => [s.id, s]));
  const winners = new Map(decision.winners.map((w) => [w.id, w]));

  // Merit: a draft for each winner. The admin issues it.
  if (winners.size) {
    const ach = await meritAchievement(admin, month, label);
    if (!ach.id) errors.push(`merit: ${ach.error}`);
    else {
      const { data: profiles, error: unread } = await admin.from("profiles").select("id, name, email, roll_number").in("id", [...winners.keys()]);
      if (unread) errors.push(`merit: ${unread.message}`);
      for (const p of profiles ?? []) {
        const w = winners.get(p.id as string)!;
        const r = await issueMeritCertificate(admin, ach.id, {
          userId: p.id as string,
          name: by.get(p.id as string)?.fullName ?? String(p.name ?? "Student"),
          email: p.email ? String(p.email) : null,
          rollNumber: (p.roll_number as string | null) ?? null,
          month,
          monthLabel: label,
          detail: `Place ${w.place} in ${w.cohort} for ${label}, with ${w.points} points.`,
        });
        if (r.issued) report.certificates++;
        if (r.error) errors.push(`merit ${p.id}: ${r.error}`);
      }
    }
  }

  // The title beside the name: first in their batch.
  const title = monthTitle(label);
  for (const [id, w] of winners) {
    if (w.place !== 1 || by.get(id)?.title === title) continue;
    const { error } = await admin.from("profiles").update({ title }).eq("id", id);
    if (error) {
      errors.push(`title: ${error.message}`);
      continue;
    }
    report.titles++;
    const n = await sendNotifications({ userIds: [id], title: `You came first in ${label}`, html: `<p>Most points in your batch for ${esc(label)}. It now shows next to your name.</p><p><a href="/leaderboard">See the leaderboard</a></p>`, type: "message", sentBy: null, batchId: batchIdFor(`champion:${month}`), link: "/leaderboard" }).catch((e: unknown) => ({ error: e instanceof Error ? e.message : String(e) }));
    if (n.error) errors.push(`title notice: ${n.error}`);
  }
  // Finished only when everything was saved; otherwise the next run goes on with the same winners.
  const end: MonthDecision = { ...decision, startedAt: null, doneAt: errors.length ? null : at };
  const closed = await admin.from("admin_settings").update({ value: end, updated_at: new Date().toISOString() }).eq("key", key);
  if (closed.error) errors.push(`monthly: not marked as done: ${closed.error.message}`);
  return report;
}
