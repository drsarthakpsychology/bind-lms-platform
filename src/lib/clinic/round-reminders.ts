import "server-only";
import { batchIdFor, sendNotifications, type NotifyInput, type NotifyReport } from "@/lib/notify/send";
import { isHiddenAccount } from "@/lib/people/hidden";
import { isTestCohort } from "@/lib/test-mode/rules";
import { isEnded } from "@/lib/cohorts/ended";
import { startsLater } from "@/lib/cohorts/joining";
import { chunk, fetchAll, must, type Db } from "./data";
import { closeWords, invitedSet, repairPublished, sendHeldNotices, type RoundPrefRow, type RoundRow } from "./rounds";
import { stepMissing } from "./teams";

/**
 * The last-day reminder for OPD preferences (run from the clinic-reminders
 * cron, every 10 minutes). Once per round, in the 24 hours before answers
 * close, only students with no answer get: "Last day for your OPD
 * preference". The send-once key `opd-round:<roundId>:last-day` makes a repeat
 * or overlapping run send nothing new. Test cohorts and test accounts are left
 * out, and so is a batch marked ended. With an invite list only invited students are reminded. Before the
 * database step it does nothing.
 */
export type RoundReminderReport = { ok: boolean; rounds: number; sent: number; errors: string[]; note?: string };
export type RoundReminderDeps = { db: Db; now: number; notify: (input: NotifyInput) => Promise<NotifyReport> };

const DAY = 86_400_000;
export const lastDayKey = (roundId: string) => `opd-round:${roundId}:last-day`;

export async function runRoundReminders({ db, now, notify }: RoundReminderDeps): Promise<RoundReminderReport> {
  // Publish notices held for Undo go out once the Undo time is over. Never stops the reminders.
  let held = 0;
  const heldErrors: string[] = [];
  try {
    held = await sendHeldNotices(db, now);
  } catch (e) {
    heldErrors.push(`held notices: ${e instanceof Error ? e.message : String(e)}`);
  }
  // Safety pass: each published schedule repairs days hit by leave or days away it missed (repairPublished never throws).
  try {
    const pub = await db.from("clinic_opd_rounds").select("cohort_id").eq("status", "published");
    for (const c of new Set((pub.data as { cohort_id: string }[] | null)?.map((x) => x.cohort_id) ?? [])) await repairPublished(db, c, null, now);
  } catch (e) {
    heldErrors.push(`repair: ${e instanceof Error ? e.message : String(e)}`);
  }
  const res = await db.from("clinic_opd_rounds").select("*").eq("status", "collecting").order("id");
  if (res.error && stepMissing(res.error)) return { ok: heldErrors.length === 0, rounds: 0, sent: held, errors: heldErrors, note: "OPD preferences are not switched on yet" };
  const due = must(res, [] as RoundRow[]).filter((r) => {
    const close = Date.parse(r.prefs_close_at);
    return close > now && close - now <= DAY && !r.last_day_sent_at;
  });
  let sent = held;
  const errors: string[] = [...heldErrors];
  for (const r of due) {
    try {
      const cohort = must(await db.from("cohorts").select("*").eq("id", r.cohort_id).maybeSingle(), null as { id: string; name?: string | null; is_test?: boolean | null; status?: string | null; completed_at?: string | null } | null);
      // An ended batch is never reminded.
      if (!cohort || isTestCohort(cohort) || isEnded(cohort)) continue;
      // Someone who joins later is not asked before their first day.
      const members = (await fetchAll<{ user_id: string; added_at?: string | null }>(() => db.from("cohort_members").select("user_id, added_at").eq("cohort_id", r.cohort_id).order("user_id"))).filter((m) => !startsLater(m.added_at, now));
      const students: string[] = [];
      for (const ids of chunk(members.map((m) => m.user_id))) {
        const people = must(await db.from("profiles").select("id, role, email, is_test, status").in("id", ids), [] as { id: string; role: string; email?: string | null; is_test?: boolean | null; status?: string | null }[]);
        for (const p of people) if (p.role === "student" && p.status !== "blocked" && !isHiddenAccount(p)) students.push(p.id);
      }
      // With an invite list, only invited students are reminded.
      const list = await invitedSet(db, r);
      if (list) students.splice(0, students.length, ...students.filter((u) => list.has(u)));
      const answered = new Set((await fetchAll<RoundPrefRow>(() => db.from("clinic_opd_round_prefs").select("*").eq("round_id", r.id).order("user_id"))).map((p) => p.user_id));
      const userIds = students.filter((u) => !answered.has(u));
      if (userIds.length) {
        const when = closeWords(r.prefs_close_at);
        const out = await notify({
          userIds,
          title: "Last day for your OPD preference",
          html: `<p>Fill it by ${when}. After that you are placed where there is room.</p><p><a href="/opd">Open OPD</a></p>`,
          type: "message",
          sentBy: null,
          batchId: batchIdFor(lastDayKey(r.id)),
        });
        sent += out.created;
        if (out.error) {
          errors.push(`${r.id}: ${out.error}`);
          continue;
        }
      }
      must(await db.from("clinic_opd_rounds").update({ last_day_sent_at: new Date(now).toISOString() }).eq("id", r.id), null);
    } catch (e) {
      errors.push(`${r.id}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return { ok: errors.length === 0, rounds: due.length, sent, errors };
}

/** The real thing: the database, the real sender, the clock. */
export async function runRoundRemindersNow(): Promise<RoundReminderReport> {
  const { createAdminClient } = await import("@/lib/supabase/server");
  return runRoundReminders({ db: createAdminClient() as unknown as Db, now: Date.now(), notify: sendNotifications });
}
