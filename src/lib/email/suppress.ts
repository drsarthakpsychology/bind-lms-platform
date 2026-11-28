import type { SupabaseClient } from "@supabase/supabase-js";
import { allRows } from "@/lib/db/all-rows";

/**
 * Addresses not to email: any email to them bounced or was marked as spam
 * (complained) in the last SUPPRESS_DAYS days, as recorded by the provider's
 * webhook on email_sends. Sending to them again hurts delivery for everyone,
 * so the shared send paths skip them and log "Skipped: address bounced".
 */

export const SUPPRESS_DAYS = 180;
export const SKIPPED_BOUNCED = "Skipped: address bounced (or marked as spam) recently. Fix the address before sending again.";

const norm = (e: string) => e.trim().toLowerCase();

/** The subset of `emails` to skip. Never throws: on a read error nothing is skipped. */
export async function suppressedAddresses(admin: SupabaseClient, emails: readonly string[], now: Date = new Date()): Promise<Set<string>> {
  const want = [...new Set(emails.map(norm).filter(Boolean))];
  const out = new Set<string>();
  if (!want.length) return out;
  const since = new Date(now.getTime() - SUPPRESS_DAYS * 86_400_000).toISOString();
  // Recipients are stored as typed; compare lower-cased on our side.
  const variants = [...new Set([...want, ...emails.map((e) => e.trim()).filter(Boolean)])];
  for (let i = 0; i < variants.length; i += 200) {
    try {
      const { data, error } = await allRows(() =>
        admin
          .from("email_sends")
          .select("id, recipient, bounced_at, complained_at")
          .in("recipient", variants.slice(i, i + 200))
          .or(`bounced_at.gte.${since},complained_at.gte.${since}`)
          .order("id"),
      );
      if (error) continue;
      for (const r of data ?? []) out.add(norm(String(r.recipient ?? "")));
    } catch {
      /* skip nothing on trouble */
    }
  }
  return out;
}

export const isSuppressed = (set: ReadonlySet<string>, email: string) => set.has(norm(email));
