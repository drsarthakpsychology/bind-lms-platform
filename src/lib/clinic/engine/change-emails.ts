import { hoursWords } from "@/lib/times";
import "server-only";
import type { ClinicBatchTimes } from "@/lib/app-api/contract";
import { appUrl } from "@/lib/app-url";
import { mergeVars, type PersonalTarget } from "@/lib/email/personal-plan";
import { richToEmailHtml, textToHtml } from "@/lib/email/rich-html";
import { batchIdFor } from "@/lib/notify/send";
import { isTestCohort } from "@/lib/test-mode/rules";
import { chunk, type Db } from "../data";
import { reachableStudent, type AccountLite } from "../papers/records";
import { addDays, localDate } from "../time";
import { timesOf } from "../teams";
import type { SendFn } from "../papers/email-reminders";
import { fmtSeat } from "./explain";
import { opdStepMissing } from "./guard";
import { indiaDayStart, type EventRow } from "./notify";

/**
 * "Your OPD days changed" emails (owner, 20 Dec). Off unless an admin switches it on for the cohort
 * (clinic_opd_email_settings.change_emails, the same settings panel as the schedule email).
 *
 * A change is emailed when, at the moment it was made, it gave the student a new day or took one
 * away within the next CHANGE_WINDOW_DAYS days (a sudden change: "you now have OPD tomorrow").
 * Changes further ahead are told in the app and by push only, and in the schedule email.
 *
 *   One email per student per sweep with every sudden change not emailed yet (the end state: a day
 *   given and taken back again is not mentioned). At most MAX_PER_DAY a day per student; the rest
 *   wait for the next day while the day is still ahead.
 *   Each history row is claimed (emailed_at, email_key) BEFORE sending, so two sweeps never email
 *   the same change twice; a send that fails gives the rows back for the next sweep.
 *   Everything goes through the usual email path (the daily limit and the waiting queue).
 *   Only changes made after the switch was turned on. Test cohorts and completed cohorts: never.
 *   Quiet before 2026_12_20_opd_pairs_mail.sql.
 */

export const CHANGE_WINDOW_DAYS = 2;
export const MAX_PER_DAY = 2;
/** Changes older than this are never emailed (the sweep runs every 10 minutes and every hour). */
const LOOK_BACK_MS = 3 * 86_400_000;
/** The key for rows looked at and not emailed (not sudden, nobody to reach). */
export const NOT_EMAILED = "none";

export const CHANGE_SUBJECT = "Your OPD days changed";

type Seat = { date: string; batch: "morning" | "evening" };
const seat = (date: string | null, batch: string | null): Seat | null => (date && (batch === "morning" || batch === "evening") ? { date, batch } : null);
const k = (s: Seat) => `${s.date}|${s.batch}`;

/** True when this seat was within the next CHANGE_WINDOW_DAYS days when the change was made, and is not past. */
export function suddenSeat(s: Seat | null, madeOn: string, today: string): s is Seat {
  return !!s && s.date >= today && s.date >= madeOn && s.date <= addDays(madeOn, CHANGE_WINDOW_DAYS);
}

/** The sudden days given and taken away by these changes (oldest first), as their end state. */
export function suddenChanges(events: readonly EventRow[], today: string): { added: Seat[]; removed: Seat[] } {
  const added = new Map<string, Seat>();
  const removed = new Map<string, Seat>();
  for (const e of [...events].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    if (!["added", "removed", "moved"].includes(e.action)) continue;
    const madeOn = localDate(Date.parse(e.created_at));
    const from = seat(e.from_date, e.from_batch);
    const to = seat(e.to_date, e.to_batch);
    if ((e.action === "removed" || e.action === "moved") && suddenSeat(from, madeOn, today)) {
      if (added.has(k(from))) added.delete(k(from));
      else removed.set(k(from), from);
    }
    if ((e.action === "added" || e.action === "moved") && suddenSeat(to, madeOn, today)) {
      if (removed.has(k(to))) removed.delete(k(to));
      else added.set(k(to), to);
    }
  }
  // Date order, morning before evening.
  const sorted = (m: Map<string, Seat>) => [...m.values()].sort((a, b) => a.date.localeCompare(b.date) || (a.batch === b.batch ? 0 : a.batch === "morning" ? -1 : 1));
  return { added: sorted(added), removed: sorted(removed) };
}

/** The email for one student. Plain words, no dashes, in the VIBHA email shell. */
export function changeEmail(t: PersonalTarget, change: { added: Seat[]; removed: Seat[] }, times: ClinicBatchTimes, link = `${appUrl()}/opd`): { subject: string; text: string; html: string } {
  const first = mergeVars(t).first_name || "there";
  const clock = (b: Seat["batch"]) => `${hoursWords(times[b].start, times[b].end)}`;
  const lines = [`Hello ${first}, your OPD days for the next few days changed.`];
  if (change.added.length) lines.push(`${change.added.length === 1 ? "New OPD day" : "New OPD days"}: ${change.added.map((s) => `${fmtSeat(s)}, ${clock(s.batch)}`).join("; ")}.`);
  if (change.removed.length) lines.push(`${change.removed.length === 1 ? "No longer an OPD day for you" : "No longer OPD days for you"}: ${change.removed.map(fmtSeat).join("; ")}.`);
  lines.push(`Please check all your OPD days: ${link}`);
  const text = lines.join("\n\n").replace(/\s*[\u2013\u2014]\s*/g, ", ");
  return { subject: CHANGE_SUBJECT, text, html: richToEmailHtml(textToHtml(text), { preheader: lines.slice(0, 2).join(" ").slice(0, 120) }) };
}

type SettingsRow = { cohort_id: string; change_emails?: boolean | null; change_emails_at?: string | null; updated_by?: string | null };
type Res<T> = { data: T | null; error: { code?: string; message?: string } | null };

export type ChangeEmailReport = { cohorts: number; students: number; sent: number; queued: number; held: number; failed: number; errors: string[]; note?: string };

/** Every cohort with the switch on: email the sudden changes not emailed yet. */
export async function runChangeEmails({ db, now, send }: { db: Db; now: number; send: SendFn }): Promise<ChangeEmailReport> {
  const report: ChangeEmailReport = { cohorts: 0, students: 0, sent: 0, queued: 0, held: 0, failed: 0, errors: [] };
  const r = (await db.from("clinic_opd_email_settings").select("*").eq("change_emails", true)) as Res<SettingsRow[]>;
  if (r.error) {
    if (opdStepMissing(r.error)) return { ...report, note: "the changed days email needs the OPD pairs and emails database update" };
    return { ...report, errors: [r.error.message ?? "settings not read"] };
  }
  for (const s of r.data ?? []) {
    try {
      const cohort = ((await db.from("cohorts").select("*").eq("id", s.cohort_id).maybeSingle()) as Res<{ name?: string | null; is_test?: boolean | null; completed_at?: string | null; reopened_at?: string | null }>).data;
      if (!cohort || isTestCohort(cohort)) continue;
      if (cohort.completed_at && !(cohort.reopened_at && cohort.reopened_at > cohort.completed_at)) continue;
      report.cohorts++;
      await cohortSweep(db, s, now, send, report);
    } catch (e) {
      report.errors.push(`${s.cohort_id}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return report;
}

async function cohortSweep(db: Db, s: SettingsRow, now: number, send: SendFn, report: ChangeEmailReport): Promise<void> {
  const cohortId = s.cohort_id;
  const switchedOn = Date.parse(s.change_emails_at ?? "");
  const since = new Date(Math.max(now - LOOK_BACK_MS, Number.isFinite(switchedOn) ? switchedOn : now - LOOK_BACK_MS)).toISOString();
  const ev = (await db
    .from("clinic_opd_events")
    .select("*")
    .eq("cohort_id", cohortId)
    .eq("entity", "assignment")
    .is("emailed_at", null)
    .gte("created_at", since)
    .order("created_at")
    .order("id")
    // One API page per sweep; rows sent here get emailed_at, so the next sweep reads the rest.
    .limit(1000)) as Res<EventRow[]>;
  if (ev.error) {
    if (opdStepMissing(ev.error)) return;
    throw new Error(ev.error.message ?? "events not read");
  }
  const rows = (ev.data ?? []).filter((e) => e.user_id && ["added", "removed", "moved"].includes(e.action));
  if (!rows.length) return;
  const today = localDate(now);
  const stamp = new Date(now).toISOString();
  const markNone = async (ids: string[]) => {
    for (const part of chunk(ids)) await db.from("clinic_opd_events").update({ emailed_at: stamp, email_key: NOT_EMAILED }).in("id", part).is("emailed_at", null);
  };

  const byUser = new Map<string, EventRow[]>();
  for (const e of rows) byUser.set(e.user_id!, [...(byUser.get(e.user_id!) ?? []), e]);
  // Rows that were never sudden are set aside for good, so later sweeps do not read them again.
  const notSudden: string[] = [];
  const due = new Map<string, EventRow[]>();
  for (const [u, list] of byUser) {
    const sudden = list.filter((e) => {
      const madeOn = localDate(Date.parse(e.created_at));
      return suddenSeat(seat(e.from_date, e.from_batch), madeOn, today) || suddenSeat(seat(e.to_date, e.to_batch), madeOn, today);
    });
    notSudden.push(...list.filter((e) => !sudden.includes(e)).map((e) => e.id));
    if (sudden.length) due.set(u, sudden);
  }
  if (notSudden.length) await markNone(notSudden);
  if (!due.size) return;

  // Emails already sent today per student (distinct keys).
  const todayRows = ((await db.from("clinic_opd_events").select("user_id, email_key").eq("cohort_id", cohortId).gte("emailed_at", indiaDayStart(now)).in("user_id", [...due.keys()])) as Res<{ user_id: string; email_key: string | null }[]>).data ?? [];
  const sentToday = new Map<string, Set<string>>();
  for (const x of todayRows) if (x.email_key && x.email_key !== NOT_EMAILED) (sentToday.get(x.user_id) ?? sentToday.set(x.user_id, new Set()).get(x.user_id)!).add(x.email_key);

  const people = new Map<string, { email: string; name: string | null }>();
  for (const part of chunk([...due.keys()])) {
    const ps = ((await db.from("profiles").select("id, name, email, role, status, expires_at, is_test").in("id", part)) as Res<({ id: string; name: string | null; email: string | null } & AccountLite)[]>).data ?? [];
    for (const p of ps) if (p.email && reachableStudent(p, now)) people.set(p.id, { email: p.email, name: p.name });
  }
  const settings = ((await db.from("clinic_opd_settings").select("*").eq("cohort_id", cohortId).maybeSingle()) as Res<Record<string, unknown>>).data;
  const times = timesOf(settings);

  for (const [userId, list] of due) {
    const ids = list.map((e) => e.id).sort();
    const person = people.get(userId);
    const change = suddenChanges(list, today);
    if (!person || (!change.added.length && !change.removed.length)) {
      await markNone(ids);
      continue;
    }
    report.students++;
    if ((sentToday.get(userId)?.size ?? 0) >= MAX_PER_DAY) {
      report.held++;
      continue;
    }
    const key = `opd-change:${cohortId}:${userId}:${batchIdFor(ids.join(","))}`.slice(0, 200);
    // Claim first: only rows this sweep took are emailed.
    const took: string[] = [];
    for (const part of chunk(ids)) {
      const c = (await db.from("clinic_opd_events").update({ emailed_at: stamp, email_key: key }).in("id", part).is("emailed_at", null).select("id")) as Res<{ id: string }[]>;
      if (c.error) report.errors.push(`${userId}: ${c.error.message ?? "not claimed"}`);
      took.push(...(c.data ?? []).map((x) => x.id));
    }
    const mine = suddenChanges(list.filter((e) => took.includes(e.id)), today);
    if (!took.length || (!mine.added.length && !mine.removed.length)) continue;
    const target: PersonalTarget = { email: person.email, name: person.name };
    const res = await send([target], { subject: CHANGE_SUBJECT, body: CHANGE_SUBJECT, templateId: key, sentBy: s.updated_by ?? "00000000-0000-0000-0000-000000000000" }, (t) => changeEmail(t, mine, times)).catch((e: unknown) => ({ error: e instanceof Error ? e.message : String(e), byEmail: [] as { email: string; outcome: string }[] }));
    const outcome = res.byEmail?.[0]?.outcome;
    if (outcome === "sent") report.sent++;
    else if (outcome === "queued") report.queued++;
    else if (outcome === "skipped") continue;
    else {
      // Not sent: the rows go back, so the next sweep tries again.
      report.failed++;
      if (res.error) report.errors.push(`${userId}: ${res.error}`);
      for (const part of chunk(took)) await db.from("clinic_opd_events").update({ emailed_at: null, email_key: null }).in("id", part).eq("email_key", key);
    }
  }
}
