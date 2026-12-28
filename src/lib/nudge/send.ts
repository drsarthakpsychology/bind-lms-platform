import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { logEmailSend, sendResendEmail } from "@/lib/auth/roster";
import { isNudgeable, personalise } from "./select";
import { dailyEmailLimit } from "@/lib/certificates/email-plan";
import { emailsSentToday } from "@/lib/certificates/server";
import { isPreviewSite } from "@/lib/email/drain-gate";
import { isQuotaStop } from "@/lib/email/pace";
import { SKIPPED_BOUNCED, isSuppressed, suppressedAddresses } from "@/lib/email/suppress";
import { saveWaitingEmail } from "@/lib/email/save-waiting";
import { queuePush } from "@/lib/app-api/push";

export type NudgeRecipient = { id: string; name: string; email: string };
export type NudgeReport = {
  sent: number;
  sentIds: string[];
  failed: Array<{ id: string; name: string; reason: string }>;
  /** Past today's allowance: saved, and sent later from Messages, Waiting. */
  queued?: number;
  skipped: number;
  notConfigured: boolean;
};

const CONCURRENCY = 5;

export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY);

/**
 * Look the students up on the server from their ids (never trust emails from
 * the browser). Blocked, test, robot and non-student accounts are dropped.
 */
export async function recipientsFor(userIds: string[]): Promise<{ recipients: NudgeRecipient[]; skipped: number }> {
  const ids = [...new Set(userIds)];
  if (!ids.length) return { recipients: [], skipped: 0 };
  const admin = createAdminClient();
  const { data } = await admin.from("profiles").select("id, name, email, status, role, is_test").in("id", ids);
  const recipients = (data ?? [])
    .filter((p) => isNudgeable({ email: p.email as string | null ?? "", status: p.status as string | null, role: p.role as string | null, isTest: p.is_test as boolean | null }))
    .map((p) => ({ id: p.id as string, name: String(p.name ?? "").trim() || String(p.email).split("@")[0], email: String(p.email) }));
  return { recipients, skipped: ids.length - recipients.length };
}

/**
 * One email per student (never a shared To/CC), a few at a time, each logged
 * to email_sends so it shows in Mail › Sent. Sends nothing when Resend isn't
 * set up and says so.
 */
export async function sendNudges(
  recipients: NudgeRecipient[],
  draft: { subject: string; message: string },
  sentBy: string | null,
): Promise<Omit<NudgeReport, "skipped">> {
  if (!emailConfigured()) return { sent: 0, sentIds: [], failed: [], notConfigured: true };
  const admin = createAdminClient();
  const sentIds: string[] = [];
  const failed: NudgeReport["failed"] = [];
  let next = 0;
  let queued = 0;
  // The daily allowance every VIBHA email shares. Past it, a nudge waits.
  let left = Math.max(0, dailyEmailLimit() - (await emailsSentToday(admin).catch(() => 0)));

  const bounced = await suppressedAddresses(admin, recipients.map((r) => r.email));

  async function worker() {
    while (next < recipients.length) {
      const r = recipients[next++];
      const subject = personalise(draft.subject, r.name);
      const text = personalise(draft.message, r.name);
      if (isSuppressed(bounced, r.email)) {
        failed.push({ id: r.id, name: r.name, reason: SKIPPED_BOUNCED });
        await logEmailSend(admin, { recipient: r.email, name: r.name, subject, templateId: "nudge", status: "failed", errorReason: SKIPPED_BOUNCED, sentAt: null, sentBy, bodyText: text }).catch(() => {});
        continue;
      }
      const later = () => saveWaitingEmail(admin, { recipient: r.email, name: r.name, subject, templateId: "nudge", text, sentBy });
      if (left <= 0 && !isPreviewSite()) {
        if (await later()) queued++;
        else failed.push({ id: r.id, name: r.name, reason: "Today's emails are used up and this one could not be saved." });
        continue;
      }
      left--;
      const res = await sendResendEmail(r.email, subject, text);
      if (!res.ok && isQuotaStop(res)) {
        left = 0;
        if (await later()) queued++;
        else failed.push({ id: r.id, name: r.name, reason: res.error ?? "Send failed." });
        continue;
      }
      await logEmailSend(admin, {
        recipient: r.email,
        name: r.name,
        subject,
        templateId: "nudge",
        status: res.ok ? "sent" : "failed",
        errorReason: res.ok ? null : (res.error ?? "Resend send failed."),
        sentAt: res.ok ? new Date().toISOString() : null,
        sentBy,
        providerId: res.id ?? null,
        bodyText: text,
      }).catch(() => {});
      if (res.ok) sentIds.push(r.id);
      else failed.push({ id: r.id, name: r.name, reason: res.error ?? "Send failed." });
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, recipients.length) }, worker));
  await notifyToo(admin, recipients, draft, sentBy);
  return { sent: sentIds.length, sentIds, failed, queued, notConfigured: false };
}

/**
 * A nudge also lands on the student's bell (owner's ask, 2026-11-06). Best
 * effort: if the notifications database step hasn't run yet, the email still
 * went and nothing breaks.
 */
async function notifyToo(
  admin: ReturnType<typeof createAdminClient>,
  recipients: NudgeRecipient[],
  draft: { subject: string; message: string },
  sentBy: string | null,
) {
  if (!recipients.length) return;
  const batch = crypto.randomUUID();
  const rows = recipients.map((r) => {
    const id = crypto.randomUUID();
    const text = personalise(draft.message, r.name);
    return {
      id,
      user_id: r.id,
      type: "nudge",
      credential_id: null,
      title: personalise(draft.subject, r.name),
      body: text.slice(0, 500),
      href: `/notifications/${id}`,
      sent_by: sentBy,
      batch_id: batch,
    };
  });
  try {
    const table = admin.from("notifications") as unknown as { insert?: (rows: unknown[]) => Promise<unknown> };
    if (typeof table.insert === "function") {
      await table.insert(rows);
      // The same nudge on the student's phone (Vibha Psychology app); never blocks.
      queuePush(rows, "messages");
    }
  } catch {
    // Database step not run yet: email-only nudge.
  }
}
