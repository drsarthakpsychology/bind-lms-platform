import "server-only";
import type { ClinicBatch, ClinicNeedsDay } from "@/lib/app-api/contract";
import { chunk, fetchAll, must, type Db } from "./data";
import { engineOn } from "./engine/guard";
import { cancelledKeys, loadRounds, publishedRound, suggestDays } from "./rounds";
import { addDays } from "./time";
import { batchOfKind } from "./timetable";
import type { SessionRow } from "./types";

type Day = { userId: string; date: string };

/** The days still owed, by student, oldest first. A visit put in by hand since (an extra one) answers one of them. */
export function owedDays(owed: readonly Day[], extras: readonly Day[], today: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const n of [...owed].sort((a, b) => a.date.localeCompare(b.date))) out.set(n.userId, [...(out.get(n.userId) ?? []), n.date]);
  for (const x of extras) if (x.date >= today && out.has(x.userId)) out.set(x.userId, out.get(x.userId)!.slice(1));
  for (const [u, d] of out) if (!d.length) out.delete(u);
  return out;
}

/** A live OPD day whose session is cancelled. */
type Lost = Day & { cancelledAt: string | null };
type Live = { id: string; user_id: string; date: string; batch: ClinicBatch; kind?: string | null; extra_id?: string | null; published_at?: string | null };

/** How far back a cancelled day still asks for a new one, in a batch with no published schedule. */
const BACK_DAYS = 30;

/**
 * The live days on a cancelled OPD, read from the sessions themselves: put the OPD back on, or move the
 * student's day, and it is gone from here. A visit put in by hand after the cancelling answers one day.
 */
async function cancelledDays(db: Db, cohortId: string, roundStart: string | null, today: string): Promise<{ left: Lost[]; used: Set<string> }> {
  // While the planner runs the batch it works out the days to come itself: days that are over are not asked for again.
  const from = (await engineOn(db, cohortId)) ? today : (roundStart ?? addDays(today, -BACK_DAYS));
  const sessions = await fetchAll<SessionRow & { updated_at?: string | null }>(() => db.from("clinic_sessions").select("*").contains("cohort_ids", [cohortId]).gte("date", from).order("date"));
  const off = new Set(cancelledKeys(sessions));
  const used = new Set<string>();
  if (!off.size) return { left: [], used };
  const live = await fetchAll<Live>(() => db.from("clinic_opd_assignments").select("*").eq("cohort_id", cohortId).eq("state", "published").gte("date", from).order("date"));
  const onOff = live.filter((a) => off.has(`${a.date}|${a.batch}`));
  // Cases saved for that day: it happened for them.
  const logged = new Set<string>();
  for (const ids of chunk(onOff.map((a) => a.id))) {
    for (const l of must(await db.from("clinic_case_logs").select("assignment_id, absent").in("assignment_id", ids), [] as { assignment_id: string; absent: boolean }[])) if (!l.absent) logged.add(l.assignment_id);
  }
  const at = new Map<string, string>();
  for (const s of sessions) if (s.updated_at) at.set(`${s.date}|${batchOfKind(s.kind)}`, s.updated_at);
  const given = live.filter((a) => a.kind === "extra" && !a.extra_id && !off.has(`${a.date}|${a.batch}`));
  const left: Lost[] = [];
  for (const a of onOff) {
    if (logged.has(a.id)) continue;
    const cancelledAt = at.get(`${a.date}|${a.batch}`) ?? null;
    const instead = given.find((g) => g.user_id === a.user_id && !used.has(g.id) && (!cancelledAt || Date.parse(g.published_at ?? "") >= Date.parse(cancelledAt)));
    if (instead) used.add(instead.id);
    else left.push({ userId: a.user_id, date: a.date, cancelledAt });
  }
  return { left, used };
}

/**
 * Students who need an OPD day, each once: their day was taken off with no other yet (from the live
 * published schedule itself), or their OPD was cancelled. The row stays until a day is given, whoever
 * gives it. Nobody is moved here. With `suggestAt` (the time now) each gets one free day to offer.
 * Never fails the page that shows it.
 */
export async function needsDay(db: Db, cohortId: string, people: readonly { userId: string; name: string | null }[], today: string, suggestAt?: number): Promise<ClinicNeedsDay[]> {
  try {
    const round = publishedRound((await loadRounds(db, cohortId)) ?? []);
    const owed = round?.plan?.needsDay ?? [];
    const lost = await cancelledDays(db, cohortId, round?.start_date ?? null, today).catch((e: unknown) => {
      console.warn("cancelled OPD days not read:", e instanceof Error ? e.message : e);
      return { left: [] as Lost[], used: new Set<string>() };
    });
    if (!owed.length && !lost.left.length) return [];
    let left = new Map<string, string[]>();
    if (owed.length) {
      const r = (await db.from("clinic_opd_assignments").select("*").eq("cohort_id", cohortId).eq("state", "published").in("user_id", [...new Set(owed.map((n) => n.userId))])) as { data: Live[] | null };
      const extras = (r.data ?? []).filter((a) => a.kind === "extra" && !a.extra_id && !lost.used.has(a.id)).map((a) => ({ userId: a.user_id, date: a.date }));
      left = owedDays(owed, extras, today);
    }
    const cancelled = new Map<string, string[]>();
    for (const l of lost.left) cancelled.set(l.userId, [...new Set([...(cancelled.get(l.userId) ?? []), l.date])].sort());
    const out = people
      .filter((p) => left.has(p.userId) || cancelled.has(p.userId))
      .map((p): ClinicNeedsDay => {
        const off = cancelled.get(p.userId);
        return { userId: p.userId, name: p.name, dates: [...new Set([...(left.get(p.userId) ?? []), ...(off ?? [])])].sort(), ...(off ? { cancelled: off } : {}) };
      });
    if (suggestAt === undefined || !out.length) return out;
    const days = await suggestDays(db, cohortId, out.map((n) => ({ userId: n.userId, date: n.dates[0]! })), suggestAt).catch(() => new Map<string, never>());
    return out.map((n) => (days.has(n.userId) ? { ...n, suggested: days.get(n.userId)! } : n));
  } catch {
    return [];
  }
}
