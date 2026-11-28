import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Claiming a waiting email before it is sent, so it goes out exactly once:
 * two admins pressing "Send waiting emails" together, or the nightly drain
 * running while an admin presses it, can never send the same row twice, and
 * a run that dies half-way never loses a row (it becomes sendable again
 * after CLAIM_STALE_MS).
 *
 * After 2026_11_28_email.sql: the row moves to status 'sending' with
 * claimed_at. Before it is pasted (no 'sending' state, no claimed_at
 * column) a column the table already has marks the claim while the row
 * stays waiting: email_sends.retried_at, certificate_email_queue.sent_at.
 * Either way the claim is one conditional update, and only the run whose
 * update changed the row sends it.
 */

export type ClaimTable = "email_sends" | "certificate_email_queue";
export type ClaimMode = "sending" | "marker";

/** A claim older than this is treated as abandoned (the send itself gives up after 15 s). */
export const CLAIM_STALE_MS = 10 * 60_000;

const CFG: Record<ClaimTable, { waiting: string; marker: string }> = {
  email_sends: { waiting: "pending", marker: "retried_at" },
  certificate_email_queue: { waiting: "queued", marker: "sent_at" },
};

export const waitingStatus = (t: ClaimTable) => CFG[t].waiting;
export const markerColumn = (t: ClaimTable) => CFG[t].marker;

// Learned once per server instance: the database step is not pasted yet.
const markerMode: Partial<Record<ClaimTable, boolean>> = {};
/** Tests only. */
export function resetClaimMode() {
  for (const k of Object.keys(markerMode)) delete markerMode[k as ClaimTable];
}

type PgError = { message?: string; code?: string } | null | undefined;

/** The error a database without 2026_11_28_email.sql gives for the 'sending' claim. */
export function isMissingClaimStep(e: PgError): boolean {
  if (!e) return false;
  if (e.code === "23514" || e.code === "42703" || e.code === "PGRST204") return true;
  return /check constraint|claimed_at|does not exist|schema cache/i.test(e.message ?? "");
}

const staleBefore = (now: Date) => new Date(now.getTime() - CLAIM_STALE_MS).toISOString();

/** A waiting row can be claimed when it has no marker, or an abandoned one. */
export function claimable(row: Record<string, unknown>, table: ClaimTable, now: Date = new Date()): boolean {
  const m = row[CFG[table].marker];
  return m == null || String(m) < staleBefore(now);
}

export type Claim = { claimed: boolean; mode: ClaimMode; error: string | null };

/** Claim one waiting row. `marker` is the row's current marker value (as read). */
export async function claimRow(admin: SupabaseClient, table: ClaimTable, id: string, marker: string | null = null, now: Date = new Date()): Promise<Claim> {
  const { waiting, marker: col } = CFG[table];
  const at = now.toISOString();
  if (!markerMode[table]) {
    const r = await admin.from(table).update({ status: "sending", claimed_at: at }).eq("id", id).eq("status", waiting).select("id");
    if (!r.error) return { claimed: Boolean(r.data?.length), mode: "sending", error: null };
    if (!isMissingClaimStep(r.error)) return { claimed: false, mode: "sending", error: r.error.message };
    markerMode[table] = true;
  }
  let q = admin.from(table).update({ [col]: at }).eq("id", id).eq("status", waiting);
  q = marker == null ? q.is(col, null) : q.eq(col, marker);
  const r = await q.select("id");
  if (r.error) return { claimed: false, mode: "marker", error: r.error.message };
  return { claimed: Boolean(r.data?.length), mode: "marker", error: null };
}

/** Finish a claimed row: `patch` is the final state (sent / failed); the claim mark is cleared. */
export async function finishRow(admin: SupabaseClient, table: ClaimTable, id: string, mode: ClaimMode, patch: Record<string, unknown>): Promise<string | null> {
  const clear: Record<string, unknown> = mode === "sending" ? { claimed_at: null } : table === "email_sends" ? { retried_at: null } : {};
  const { error } = await admin.from(table).update({ ...clear, ...patch }).eq("id", id);
  return error?.message ?? null;
}

/** Put a claimed row back to waiting (allowance used up, network trouble, preview site). */
export async function releaseRow(admin: SupabaseClient, table: ClaimTable, id: string, mode: ClaimMode): Promise<string | null> {
  const { waiting, marker } = CFG[table];
  const patch = mode === "sending" ? { status: waiting, claimed_at: null } : { [marker]: null };
  const { error } = await admin.from(table).update(patch).eq("id", id);
  return error?.message ?? null;
}

/**
 * Rows a dead run left in 'sending' for more than CLAIM_STALE_MS go back to
 * waiting (resent with the same idempotency key, so the provider never
 * delivers a second copy within 24 hours). Returns how many came back.
 * Before the database step there is no 'sending' state: abandoned markers
 * are simply claimable again (see claimable).
 */
export async function recoverStuck(admin: SupabaseClient, table: ClaimTable, now: Date = new Date()): Promise<number> {
  if (markerMode[table]) return 0;
  const r = await admin.from(table).update({ status: CFG[table].waiting, claimed_at: null }).eq("status", "sending").lt("claimed_at", staleBefore(now)).select("id");
  if (r.error) return 0;
  return r.data?.length ?? 0;
}

/** The idempotency key for one row (the same row is never delivered twice within 24 hours). */
export const rowSendKey = (table: ClaimTable, id: string) => `${table}/${id}`;
