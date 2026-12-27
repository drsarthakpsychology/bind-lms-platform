import "server-only";
import type { LiveNumber } from "@/lib/app-api/contract";
import { closedNow, isStaff } from "@/lib/ops/closed";
import { createAdminClient } from "@/lib/supabase/server";

/**
 * "Has anything changed?" One text that moves with every change that concerns
 * this person (public.live_number, supabase/migrations_pending/2026_12_27_live.sql:
 * the database raises the numbers itself, so the website, the app and the jobs
 * all count, whoever makes the change). One small read; nothing else.
 */
/** A page that shows nothing of others only asks whether the app is closed. No read of its own: the setting is kept for some seconds. */
export async function closedOnly(role: string): Promise<LiveNumber> {
  const closed = !isStaff(role) && Boolean(await closedNow());
  return { v: 1, ready: true, n: "0", every: 60, closed };
}

/** Seconds until the next question. */
export const LIVE_EVERY = 10;
const CLOSED_EVERY = 60;
/** Before the database step: ask rarely, a new answer comes only once it ran. */
const NOT_READY_EVERY = 300;

const missing = (e: { code?: string; message?: string }) => ["42883", "42P01", "PGRST202", "PGRST205"].includes(e.code ?? "") || /live_number|live_marks/.test(e.message ?? "");

export async function liveNumber(who: { id: string; role: string }, cohortId: string | null = null): Promise<LiveNumber> {
  const staff = isStaff(who.role);
  const [r, closed] = await Promise.all([
    createAdminClient().rpc("live_number", { p_user: who.id, p_admin: staff, p_cohort: staff ? cohortId : null }) as unknown as Promise<{ data: string | null; error: { code?: string; message?: string } | null }>,
    staff ? null : closedNow(),
  ]);
  if (r.error && !missing(r.error)) throw new Error(`live number: ${r.error.code ?? ""} ${r.error.message ?? ""}`);
  const ready = !r.error;
  return { v: 1, ready, n: ready ? String(r.data ?? "0") : "0", every: closed ? CLOSED_EVERY : ready ? LIVE_EVERY : NOT_READY_EVERY, closed: Boolean(closed) };
}
