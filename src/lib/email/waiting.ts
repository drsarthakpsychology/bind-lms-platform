import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { allRows, allRowsIn } from "@/lib/db/all-rows";
import { dailyEmailLimit } from "@/lib/certificates/email-plan";
import { drainEmailQueue, emailConfigured, emailsSentToday } from "@/lib/certificates/server";
import { isHiddenAccount } from "@/lib/people/hidden";
import { isRemovedAccount } from "@/lib/people/removal-rules";
import { ALL_WAITING, sendWaitingPersonal } from "./personal";
import { RANK, emailRank } from "./rank";
import { SUPPRESS_DAYS } from "./suppress";
import { sendCredentialEmails, sendResendEmail } from "@/lib/auth/roster";
import { appUrl } from "@/lib/app-url";

/**
 * Everything behind the one "Send waiting emails" button in admin Messages:
 * how many emails today still allows, how many wait, whose address does not
 * work, and the send itself (most important first, never twice).
 */

export type BouncedPerson = { userId: string; name: string; email: string; why: "bounced" | "spam"; at: string };
export type WaitingSummary = {
  /** False when this site has no email key. */
  configured: boolean;
  limit: number;
  left: number;
  waiting: number;
  /** What waits, most important first. */
  kinds: { label: string; count: number }[];
  bounced: BouncedPerson[];
};
export type WaitingRun = { error: string | null; sent: number; failed: number; left: number };

const KIND: Record<number, string> = {
  [RANK.login]: "Login",
  [RANK.schedule]: "Schedule and day changes",
  [RANK.message]: "Messages",
  [RANK.certificate]: "Certificates",
  [RANK.other]: "Other",
};

/** People whose address bounced or marked us as spam, while that is still their address. */
export async function bouncedPeople(admin: SupabaseClient, now: Date = new Date()): Promise<BouncedPerson[]> {
  const since = new Date(now.getTime() - SUPPRESS_DAYS * 86_400_000).toISOString();
  const { data } = await allRows(() => admin.from("email_sends").select("id, recipient, bounced_at, complained_at").or(`bounced_at.gte.${since},complained_at.gte.${since}`).order("id"));
  const bad = new Map<string, { at: string; why: "bounced" | "spam" }>();
  for (const r of data ?? []) {
    const e = String(r.recipient ?? "").trim().toLowerCase();
    const at = String(r.bounced_at ?? r.complained_at ?? "");
    if (!e || at <= (bad.get(e)?.at ?? "")) continue;
    bad.set(e, { at, why: r.bounced_at ? "bounced" : "spam" });
  }
  if (!bad.size) return [];
  type P = { id: string; name: string | null; email: string | null; status: string | null; is_test: boolean | null; block_reason: string | null };
  const { data: people } = await allRowsIn<P>([...bad.keys()], (chunk) => admin.from("profiles").select("id, name, email, status, is_test, block_reason").in("email", chunk).order("id"));
  return (people ?? [])
    .filter((p) => !isHiddenAccount(p) && !isRemovedAccount(p) && p.status !== "blocked")
    .map((p) => {
      const email = String(p.email).trim().toLowerCase();
      return { userId: p.id, name: String(p.name ?? "").trim() || email, email, ...bad.get(email)! };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function waitingSummary(admin: SupabaseClient, now: Date = new Date()): Promise<WaitingSummary> {
  const since = new Date(now.getTime() - (ALL_WAITING.maxAgeDays ?? 30) * 86_400_000).toISOString();
  const [used, mail, certs, bounced] = await Promise.all([
    emailsSentToday(admin).catch(() => 0),
    allRows(() => admin.from("email_sends").select("id, template_id, subject").eq("status", "pending").gte("created_at", since).order("id")),
    admin.from("certificate_email_queue").select("id", { count: "exact", head: true }).eq("status", "queued"),
    bouncedPeople(admin, now).catch(() => [] as BouncedPerson[]),
  ]);
  const n = new Map<number, number>();
  for (const r of mail.data ?? []) {
    const k = emailRank(r.template_id as string | null, r.subject as string | null);
    n.set(k, (n.get(k) ?? 0) + 1);
  }
  const certCount = certs.error ? 0 : (certs.count ?? 0);
  if (certCount) n.set(RANK.certificate, (n.get(RANK.certificate) ?? 0) + certCount);
  const kinds = [...n].sort((a, b) => a[0] - b[0]).map(([k, count]) => ({ label: KIND[k] ?? "Other", count }));
  const limit = dailyEmailLimit();
  return { configured: emailConfigured(), limit, left: Math.max(0, limit - used), waiting: kinds.reduce((a, k) => a + k.count, 0), kinds, bounced };
}

/**
 * Send what waits, up to today's allowance: login, schedule and messages
 * first, then certificates, then the rest. Each email is claimed before it is
 * sent, so two runs at once never send one twice.
 */
export async function sendAllWaiting(admin: SupabaseClient, sentBy: string | null, budgetMs = 240_000): Promise<WaitingRun> {
  if (!emailConfigured()) return { error: "Email isn't set up on this site.", sent: 0, failed: 0, left: 0 };
  const until = Date.now() + budgetMs;
  const first = await sendWaitingPersonal(admin, { ...ALL_WAITING, maxRank: RANK.message, until });
  if (first.error) return { ...first };
  const certs = await drainEmailQueue(admin, sentBy, undefined, until);
  const rest = await sendWaitingPersonal(admin, { ...ALL_WAITING, until });
  return { error: rest.error, sent: first.sent + certs.sent + rest.sent, failed: first.failed + rest.failed, left: rest.left + (certs.error ? 0 : certs.left) };
}

export const ADDRESS_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Correct a student's email address: it is also their login, so the account,
 * the profile and their login invite change together. Emails already waiting
 * for the old address go to the new one. A login link still open was sent to
 * the wrong inbox: it stops working, and a new one goes to the new address.
 */
export async function correctAddress(admin: SupabaseClient, userId: string, next: string, sentBy: string | null = null): Promise<{ error: string | null }> {
  const email = next.trim().toLowerCase();
  if (!ADDRESS_RE.test(email)) return { error: "Type a full email address." };
  const { data: me, error } = await admin.from("profiles").select("id, email, role").eq("id", userId).maybeSingle();
  if (error || !me) return { error: "Could not find this person. Try again." };
  if (me.role !== "student") return { error: "Only a student's address can be changed here." };
  const old = String(me.email ?? "").trim();
  if (old.toLowerCase() === email) return { error: "That is the address that does not work. Type the correct one." };
  const { data: taken, error: takenErr } = await admin.from("profiles").select("id").eq("email", email).limit(1);
  if (takenErr) return { error: "Could not check that address. Try again." };
  if (taken?.length) return { error: "Another account already uses that address." };
  const auth = await admin.auth.admin.updateUserById(userId, { email, email_confirm: true });
  if (auth.error) return { error: `Could not change the login: ${auth.error.message}` };
  const saved = await admin.from("profiles").update({ email }).eq("id", userId).select("id");
  if (saved.error || !saved.data?.length) {
    // Never leave the login and the profile on two addresses.
    await admin.auth.admin.updateUserById(userId, { email: old, email_confirm: true });
    return { error: "Could not save the new address, so nothing changed. Try again." };
  }
  await admin.from("credential_invites").update({ email }).eq("email", old);
  const closed = await admin.from("account_setup_tokens").update({ revoked_at: new Date().toISOString() }).eq("user_id", userId).is("used_at", null).is("revoked_at", null).select("id");
  if (closed.error) console.error("address change: old login link not cancelled:", closed.error.message);
  const { data: invite } = await admin.from("credential_invites").select("setup_completed_at").eq("email", email).maybeSingle();
  const needsLink = Boolean(closed.error || closed.data?.length || (invite && !invite.setup_completed_at));
  // A login email already waiting is replaced by the new link below, never sent as well.
  if (needsLink) await admin.from("email_sends").delete().eq("recipient", old).eq("status", "pending").eq("template_id", "credential");
  await admin.from("email_sends").update({ recipient: email }).eq("recipient", old).eq("status", "pending");
  await admin.from("certificate_email_queue").update({ recipient: email }).eq("recipient", old).eq("status", "queued");
  if (needsLink) {
    // Making the new link also cancels any link still open.
    const sent = await sendCredentialEmails([email], { admin, appUrl: appUrl(), sendEmail: sendResendEmail, sentBy });
    if (!sent.sent && !sent.queued) return { error: "The address is changed, but the new login link did not go out. Send it from their page." };
  }
  return { error: null };
}
