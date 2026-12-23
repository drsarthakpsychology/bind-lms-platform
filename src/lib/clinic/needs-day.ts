import "server-only";
import type { ClinicNeedsDay } from "@/lib/app-api/contract";
import type { Db } from "./data";
import { loadRounds, publishedRound } from "./rounds";

type Day = { userId: string; date: string };

/** The days still owed, by student, oldest first. A visit put in by hand since (an extra one) answers one of them. */
export function owedDays(owed: readonly Day[], extras: readonly Day[], today: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const n of [...owed].sort((a, b) => a.date.localeCompare(b.date))) out.set(n.userId, [...(out.get(n.userId) ?? []), n.date]);
  for (const x of extras) if (x.date >= today && out.has(x.userId)) out.set(x.userId, out.get(x.userId)!.slice(1));
  for (const [u, d] of out) if (!d.length) out.delete(u);
  return out;
}

/**
 * Students whose OPD day was taken off with no other day yet, from the live published schedule itself:
 * so the row stays until a day is given, whoever gives it. Never fails the page that shows it.
 */
export async function needsDay(db: Db, cohortId: string, people: readonly { userId: string; name: string | null }[], today: string): Promise<ClinicNeedsDay[]> {
  try {
    const owed = publishedRound((await loadRounds(db, cohortId)) ?? [])?.plan?.needsDay ?? [];
    if (!owed.length) return [];
    const r = (await db.from("clinic_opd_assignments").select("*").eq("cohort_id", cohortId).eq("state", "published").in("user_id", [...new Set(owed.map((n) => n.userId))])) as { data: { user_id: string; date: string; kind?: string | null; extra_id?: string | null }[] | null };
    const extras = (r.data ?? []).filter((a) => a.kind === "extra" && !a.extra_id).map((a) => ({ userId: a.user_id, date: a.date }));
    const left = owedDays(owed, extras, today);
    return people.filter((p) => left.has(p.userId)).map((p) => ({ userId: p.userId, name: p.name, dates: left.get(p.userId)! }));
  } catch {
    return [];
  }
}
