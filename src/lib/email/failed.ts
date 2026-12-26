import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { allRows, allRowsIn } from "@/lib/db/all-rows";
import { adminSight } from "@/lib/people/sight";
import { openFailures, type FailRow } from "./failed-pick";

const COLS = "id, recipient, name, subject, template_id, status, error_reason, sent_at, created_at, body_text, delivered_at, opened_at, clicked_at, bounced_at";

/** True when the database has the "Clear failed" column yet. */
async function hasDismissed(admin: SupabaseClient): Promise<boolean> {
  const { error } = await admin.from("email_sends").select("dismissed_at").limit(1);
  return !error;
}

/**
 * Failed sends still worth a look (newest first): not cleared, not to a test
 * address or someone outside Batches I see, and not already fixed by a later good send to the same person.
 */
export async function loadOpenFailures<T extends FailRow = FailRow & Record<string, unknown>>(admin: SupabaseClient, limit = 300, opts: { /** A read that fails is an error, not an empty list. */ strict?: true } = {}): Promise<T[]> {
  let q = admin.from("email_sends").select(COLS).eq("status", "failed").order("created_at", { ascending: false }).limit(1000);
  if (await hasDismissed(admin)) q = q.is("dismissed_at", null);
  const { data: failed, error } = await q;
  if (opts.strict && error) throw new Error(error.message);
  const sight = await adminSight();
  const rows = ((failed ?? []) as unknown as T[]).filter((r) => !sight.hiddenEmails.has(String(r.recipient).toLowerCase()));
  if (!rows.length) return [];
  const emails = [...new Set(rows.map((r) => r.recipient))];
  const { data: ok } = await allRowsIn(emails.slice(0, 500), (chunk) =>
    admin.from("email_sends").select("id, recipient, created_at").in("recipient", chunk).in("status", ["sent", "delivered"]).order("id"),
  );
  return openFailures(rows, (ok ?? []) as { recipient: string; created_at: string }[]).slice(0, limit);
}

/** Hide every open failure the admin can see (never one left out by Batches I see). Returns how many, or an error if the DB step hasn't run. */
export async function dismissFailures(admin: SupabaseClient): Promise<{ cleared: number; error: string | null }> {
  if (!(await hasDismissed(admin))) return { cleared: 0, error: "Run the new database step (2026_11_mail_clear.sql) first, then try again." };
  const { hiddenEmails } = await adminSight();
  const read = await allRows<{ id: string; recipient: string | null }>(() => admin.from("email_sends").select("id, recipient").eq("status", "failed").is("dismissed_at", null).order("id"));
  if (read.error) return { cleared: 0, error: read.error.message ?? "Could not read the failed emails." };
  const ids = (read.data ?? []).filter((r) => !hiddenEmails.has(String(r.recipient).toLowerCase())).map((r) => r.id);
  let cleared = 0;
  for (let i = 0; i < ids.length; i += 200) {
    const { data, error } = await admin.from("email_sends").update({ dismissed_at: new Date().toISOString() }).in("id", ids.slice(i, i + 200)).select("id");
    if (error) return { cleared, error: error.message };
    cleared += data?.length ?? 0;
  }
  return { cleared, error: null };
}
