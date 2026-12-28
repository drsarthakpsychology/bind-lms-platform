import "server-only";
import { logEmailSend, sendResendEmail } from "@/lib/auth/roster";
import { appUrl } from "@/lib/app-url";
import { dailyEmailLimit } from "@/lib/certificates/email-plan";
import { emailsSentToday } from "@/lib/certificates/server";
import { allRowsIn } from "@/lib/db/all-rows";
import { claimRow, claimable, finishRow, recoverStuck, releaseRow, rowSendKey } from "@/lib/email/claim";
import { isPreviewSite } from "@/lib/email/drain-gate";
import { explainFailure, isQuotaStop } from "@/lib/email/pace";
import { escapeHtml, richToEmailHtml } from "@/lib/email/rich-html";
import { SKIPPED_BOUNCED, isSuppressed, suppressedAddresses } from "@/lib/email/suppress";
import type { createAdminClient } from "@/lib/supabase/server";
import { batchIdFor, onceId } from "./once-id";

/**
 * The email copy of an in-app notice. Every copy is saved as waiting BEFORE
 * the first one is sent, under an id made from the message and the person,
 * then claimed and sent. So a send that stops part way loses nothing (a second
 * run, "Send waiting emails" or the nightly send carries on) and nobody gets
 * it twice, however many runs there are.
 */

type Admin = ReturnType<typeof createAdminClient>;
export type CopyPerson = { id: string; email: string | null; name: string | null; is_test?: boolean | null };
export type CopyResult = { emailed: number; emailFailed: number; emailBounced: number; emailQueued: number };
type Message = { batchId: string; title: string; text: string; html: string; templateId: string; sentBy: string | null };

/** The one email row a person can have for a message. */
export const copyId = (batchId: string, userId: string) => onceId(batchIdFor(`email:${batchId}`), userId);

/** Only a send that stopped this recently is carried on with (the provider also remembers a key for a day). */
export const RESUME_MS = 24 * 3_600_000;

/**
 * Of the people who already have the notice, those whose email copy is not
 * known to have been dealt with. A copy sent before copies had their own id
 * is found by its subject and time. Null when it cannot be checked.
 */
export async function withoutCopy(admin: Admin, m: { batchId: string; title: string; templateId: string; people: CopyPerson[]; had: { user_id: unknown; created_at?: unknown }[] }): Promise<CopyPerson[] | null> {
  const since = Date.now() - RESUME_MS;
  const at = new Map(m.had.map((h) => [String(h.user_id), Date.parse(String(h.created_at ?? ""))]));
  const recent = m.people.filter((p) => (at.get(p.id) ?? 0) > since);
  if (!recent.length) return [];
  const from = new Date(Math.min(...recent.map((p) => at.get(p.id)!)) - 60_000).toISOString();
  const { data, error } = await allRowsIn<{ id: string; recipient: string }>(recent.map((p) => String(p.email ?? "")).filter(Boolean), (c) =>
    admin.from("email_sends").select("id, recipient").eq("template_id", m.templateId).eq("subject", m.title).gte("created_at", from).in("recipient", c).order("id"),
  );
  if (error) return null;
  const mine = new Set(recent.map((p) => copyId(m.batchId, p.id)));
  const older = new Set((data ?? []).filter((r) => !mine.has(r.id)).map((r) => r.recipient));
  return recent.filter((p) => !older.has(String(p.email ?? "")));
}

export async function sendEmailCopies(admin: Admin, everyone: CopyPerson[], m: Message): Promise<CopyResult> {
  const out: CopyResult = { emailed: 0, emailFailed: 0, emailBounced: 0, emailQueued: 0 };
  // Test accounts have no real inbox.
  const people = everyone.filter((p) => String(p.email ?? "") && !p.is_test);
  if (!people.length) return out;
  // Email is not set up: say that none went out, never a silent nothing.
  if (!process.env.RESEND_API_KEY) return { ...out, emailFailed: people.length };

  const site = appUrl();
  const bounced = await suppressedAddresses(admin, people.map((p) => p.email!));
  const rows = people.map((p) => {
    const link = `${site}/notifications/${onceId(m.batchId, p.id)}`;
    const skip = isSuppressed(bounced, p.email!);
    return {
      id: copyId(m.batchId, p.id),
      recipient: p.email!,
      name: p.name ?? null,
      subject: m.title,
      template_id: m.templateId,
      status: skip ? "failed" : "pending",
      error_reason: skip ? SKIPPED_BOUNCED : null,
      sent_by: m.sentBy,
      body_text: `${m.text}\n\nOpen it on VIBHA: ${link}`,
      html: richToEmailHtml(`<h2>${escapeHtml(m.title)}</h2>${m.html}<p><a href="${link}">Open it on VIBHA</a></p>`, { preheader: m.text.slice(0, 120) }),
    };
  });

  // A preview site may share the live database: it never leaves emails waiting
  // for real people, and the sender itself refuses all but the test address.
  if (isPreviewSite()) {
    for (const r of rows) {
      const res = r.status === "failed" ? { ok: false, error: SKIPPED_BOUNCED, id: undefined } : await sendResendEmail(r.recipient, r.subject, r.body_text, r.html);
      await logEmailSend(admin, { recipient: r.recipient, name: r.name, subject: r.subject, templateId: r.template_id, status: res.ok ? "sent" : "failed", errorReason: res.ok ? null : (res.error ?? "Send failed."), sentAt: res.ok ? new Date().toISOString() : null, sentBy: r.sent_by, providerId: res.id ?? null, bodyText: r.body_text, html: r.html, ownRetry: true });
      if (res.ok) out.emailed++;
      else out.emailFailed++;
      if (r.status === "failed") out.emailBounced++;
    }
    return out;
  }

  // 1. Save them all. A copy another run saved is left as it is.
  for (let i = 0; i < rows.length; i += 500) {
    const { error } = await admin.from("email_sends").upsert(rows.slice(i, i + 500), { onConflict: "id", ignoreDuplicates: true });
    if (error) {
      console.error("email copies: not saved, so not sent:", error.message);
      out.emailFailed += rows.length - i;
      rows.length = i;
      break;
    }
  }
  // Copies a stopped run was in the middle of come back to waiting (same key: the provider never sends a second).
  await recoverStuck(admin, "email_sends");
  type Saved = { id: string; status: string; retried_at: string | null; error_reason: string | null };
  const { data, error } = await allRowsIn<Saved>(rows.map((r) => r.id), (c) => admin.from("email_sends").select("id, status, retried_at, error_reason").in("id", c).order("id"));
  if (error) return { ...out, emailQueued: rows.length };
  const saved = new Map((data ?? []).map((r) => [r.id, r]));

  // 2. Send what today's allowance (shared by every VIBHA email) covers; the rest wait.
  let left = Math.max(0, dailyEmailLimit() - (await emailsSentToday(admin).catch(() => 0)));
  for (const r of rows) {
    const s = saved.get(r.id);
    if (s?.status === "failed") {
      out.emailFailed++;
      if (s.error_reason === SKIPPED_BOUNCED) out.emailBounced++;
      continue;
    }
    if (s?.status !== "pending" || !claimable(s, "email_sends")) continue; // sent already, or another run has it
    if (left <= 0) {
      out.emailQueued++;
      continue;
    }
    const claim = await claimRow(admin, "email_sends", r.id, s.retried_at ?? null);
    if (!claim.claimed) {
      if (claim.error) out.emailQueued++; // it stays waiting
      continue;
    }
    left--;
    const res = await sendResendEmail(r.recipient, r.subject, r.body_text, r.html, undefined, { idempotencyKey: rowSendKey("email_sends", r.id) });
    if (!res.ok && (isQuotaStop(res) || explainFailure(res.error).kind === "network")) {
      // The day is used up, or the provider could not be reached: it waits, under the same key.
      await releaseRow(admin, "email_sends", r.id, claim.mode);
      if (isQuotaStop(res)) left = 0;
      out.emailQueued++;
      continue;
    }
    await finishRow(admin, "email_sends", r.id, claim.mode, res.ok ? { status: "sent", sent_at: new Date().toISOString(), provider_id: res.id ?? null, error_reason: null } : { status: "failed", error_reason: res.error ?? "Send failed." });
    if (res.ok) out.emailed++;
    else out.emailFailed++;
  }
  return out;
}
