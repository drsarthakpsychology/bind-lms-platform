/**
 * Reopen brings a batch back exactly as it was, so what it was before it
 * ended ("upcoming" or "active") is kept in the batch's own history
 * (clinic_opd_events: entity cohort, action completed, before.status). Every
 * way of ending a batch calls `rememberStatus`; reopening asks `statusBefore`.
 */
import { localDate } from "@/lib/clinic/time";
import type { EndedDb } from "./ended";

type Open = "upcoming" | "active";
const open = (v: unknown): Open | null => (v === "upcoming" || v === "active" ? v : null);

/** Never throws: a history that cannot be written never stops the end itself. */
export async function rememberStatus(db: EndedDb, cohortId: string, status: string | null | undefined, actor: string | null, reason?: string | null): Promise<void> {
  try {
    const r = (await db.from("clinic_opd_events").insert({
      cohort_id: cohortId,
      user_id: null,
      entity: "cohort",
      action: "completed",
      auto: false,
      actor,
      before: { status: open(status) ?? "active" },
      after: null,
      reason: reason?.slice(0, 500) ?? null,
      facts: {},
      notified_at: new Date().toISOString(),
    })) as { error: { code?: string; message?: string } | null };
    if (r.error) console.warn("batch status before it ended not saved:", r.error.code, r.error.message);
  } catch (e) {
    console.warn("batch status before it ended not saved:", e instanceof Error ? e.message : e);
  }
}

/** What an ended batch goes back to. With nothing kept (ended by an older version): upcoming only while its first day is still to come. */
export async function statusBefore(db: EndedDb, cohortId: string, startsOn: string | null | undefined, now: number): Promise<Open> {
  try {
    const r = (await db.from("clinic_opd_events").select("before, created_at").eq("cohort_id", cohortId).eq("entity", "cohort").eq("action", "completed").order("created_at", { ascending: false }).limit(1)) as { data: { before?: { status?: unknown } | null }[] | null; error: unknown };
    const kept = r.error ? null : open(r.data?.[0]?.before?.status);
    if (kept) return kept;
  } catch {
    // Worked out below.
  }
  return startsOn && startsOn > localDate(now) ? "upcoming" : "active";
}
