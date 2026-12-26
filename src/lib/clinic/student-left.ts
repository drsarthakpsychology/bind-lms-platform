import "server-only";
import type { DaySlot, PausedDays } from "@/lib/app-api/contract-day";
import { notifyClinic } from "@/lib/notify/clinic";
import { adminCohort, chunk, cohortStudents, must, namesOf, todayOf, type Db } from "./data";
import type { DayRes } from "./day-settings";
import { markOpdDirty, withoutLogged } from "./engine/guard";
import { fmtDay } from "./opd-day-memory";
import { withDaysLock } from "./schedule-lock";
import { addDays, daysBetween } from "./time";
import { partnersOn } from "./travel-partners";
import type { AssignmentRow } from "./types";

/**
 * A student ends (owner, 26 Dec 2026): their coming OPD days are free, who
 * travels with them is told, and the seats show as freed in ./free-seats.ts,
 * which suggests somebody. Days that are over, and days with cases, stay.
 * `daysAhead` is read BEFORE the account goes (a delete takes the rows).
 * Nothing here throws: ending the account never depends on it.
 */
type Ahead = { cohortId: string; name: string; days: (DaySlot & { id: string; partners: string[] })[] }[];

export async function daysAhead(db: Db, userId: string, now: number): Promise<Ahead> {
  try {
    const rows = must((await db.from("clinic_opd_assignments").select("*").eq("user_id", userId).eq("state", "published").gte("date", todayOf(now)).order("date")) as DayRes<AssignmentRow[]>, []);
    if (!rows.length) return [];
    const free = new Set(await withoutLogged(db, rows.map((r) => r.id)));
    const name = (await namesOf(db, [userId])).get(userId)?.name?.trim() || "Your travel partner";
    const out: Ahead = [];
    for (const cohortId of [...new Set(rows.map((r) => r.cohort_id))]) {
      const days: Ahead[number]["days"] = [];
      for (const r of rows) if (r.cohort_id === cohortId && free.has(r.id)) days.push({ id: r.id, date: r.date, batch: r.batch, partners: await partnersOn(db, cohortId, userId, r.date, r.batch) });
      if (days.length) out.push({ cohortId, name, days });
    }
    return out;
  } catch (e) {
    console.warn("opd days of a leaving student not read:", e instanceof Error ? e.message : e);
    return [];
  }
}

export async function studentLeft(db: Db, ahead: Ahead, actor: string, now: number): Promise<void> {
  for (const { cohortId, name, days } of ahead) {
    try {
      // The published schedule takes them out of the team and the plan by itself; what it does not hold (extra visits, no schedule) goes here.
      await markOpdDirty(db, cohortId, "member", now);
      await withDaysLock(db, cohortId, async () => {
        for (const ids of chunk(await withoutLogged(db, days.map((d) => d.id)))) must(await db.from("clinic_opd_assignments").delete().in("id", ids).eq("state", "published"), null);
      });
      // Without the student's id, so it is still there when the account is deleted.
      const at = new Date(now).toISOString();
      const e = await db.from("clinic_opd_events").insert(days.map((d) => ({ id: crypto.randomUUID(), cohort_id: cohortId, user_id: null, entity: "cohort", action: "seat_freed", auto: true, actor, from_date: d.date, from_batch: d.batch, facts: {}, notified_at: at, emailed_at: at, email_key: "none" })));
      if (e.error) console.warn("freed seats not noted:", e.error.code, e.error.message);
      const told = new Map<string, string[]>();
      for (const d of days) for (const u of d.partners) told.set(u, [...(told.get(u) ?? []), fmtDay(d.date)]);
      for (const [u, list] of told) {
        const when = list.length < 2 ? list[0] : `${list.slice(0, -1).join(", ")} and ${list.at(-1)}`;
        await notifyClinic({ userIds: [u], title: `${name} does not come to OPD any more`, text: `You come alone on ${when}. Write to the admin if you need another day.`, sentBy: actor, link: "/opd", linkLabel: "Open OPD" });
      }
    } catch (e) {
      console.warn("opd days of a leaving student not freed:", e instanceof Error ? e.message : e);
    }
  }
}

/** How long before a paused student's OPD he is warned. */
export const PAUSED_WARN = 3;

/** OPD days of paused students from today to `within` days ahead. Paused keeps the days: he decides. */
export async function pausedDaysOf(db: Db, cohortId: string, within: number, now: number): Promise<PausedDays["items"]> {
  const today = todayOf(now);
  const rows = must((await db.from("clinic_opd_assignments").select("*").eq("cohort_id", cohortId).eq("state", "published").gte("date", today).lte("date", addDays(today, within)).order("date")) as DayRes<AssignmentRow[]>, []);
  if (!rows.length) return [];
  const stopped = new Set<string>();
  for (const ids of chunk([...new Set(rows.map((r) => r.user_id))])) for (const p of must((await db.from("profiles").select("id, status").in("id", ids)) as DayRes<{ id: string; status: string | null }[]>, [])) if (p.status === "blocked" || p.status === "paused") stopped.add(p.id);
  if (!stopped.size) return [];
  // Ended students are not paused: cohortStudents leaves them out.
  const by = new Map((await cohortStudents(db, cohortId)).map((p) => [p.userId, p]));
  return rows.flatMap((r) => {
    const p = stopped.has(r.user_id) ? by.get(r.user_id) : undefined;
    return p ? [{ userId: p.userId, name: p.name, roll: p.roll, date: r.date, batch: r.batch, inDays: daysBetween(today, r.date) }] : [];
  });
}

/** GET /clinic/admin/opd/paused-days */
export async function pausedDays(db: Db, cohort: string | null, now: number): Promise<PausedDays> {
  const { cohortId } = await adminCohort(db, cohort);
  return { v: 1, cohortId, items: cohortId ? await pausedDaysOf(db, cohortId, PAUSED_WARN, now) : [] };
}
