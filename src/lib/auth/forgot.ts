import "server-only";
import { after } from "next/server";
import { appUrl } from "@/lib/app-url";
import { EMAIL_RE, logEmailSend, previewBlocks, RESET_SUBJECT, sendCredentialEmails, sendResendEmail } from "@/lib/auth/roster";
import { dailyEmailLimit } from "@/lib/certificates/email-plan";
import { emailConfigured, emailsSentToday } from "@/lib/certificates/server";
import { SKIPPED_BOUNCED, suppressedAddresses } from "@/lib/email/suppress";
import { accountStatus } from "@/lib/people/account-status";
import { phoneOnly } from "@/lib/people/phone-only";
import { isRemovedAccount } from "@/lib/people/removal-rules";
import { maskEmails, rateLimitResult } from "@/lib/rate-limit";
import { rateLimitFast } from "@/lib/rate-limit-fast";
import { createAdminClient } from "@/lib/supabase/server";

/**
 * "Forgot password?": the person gets the same one-time link an admin can send
 * (issueSetupLink), by email, without asking anyone. Shared by the website
 * (/forgot-password) and the app (POST /api/app/v1/auth/forgot).
 *
 * The answer is the same for an address we know and one we do not: everything
 * that depends on the address runs after the answer has gone. Asking changes no
 * password and ends no sign-in; only using the link does.
 */
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
/** A whole college can share one internet address, so its hour is generous. */
export const FORGOT_PER_NETWORK = 30;
export const FORGOT_PER_ADDRESS = 3;
/** One inbox in a day. After that WhatsApp helps, and the last link still works. */
export const FORGOT_PER_DAY = 4;
/** Of the day's emails, so that logins and certificates always have their share. */
export const FORGOT_ALL_DAY = 40;

/** false: no email can go out at all now, to anybody. null: that could not be checked. Never says anything about the address. */
export type ForgotAnswer = { ok: true; mailed: boolean | null };

export const cleanAddress = (typed: unknown): string | null => {
  const email = String(typed ?? "").trim().toLowerCase();
  return email.length <= 254 && EMAIL_RE.test(email) && !/[,;<>]/.test(email) ? email : null;
};

async function allowed(key: string, limit: number, windowMs: number): Promise<boolean> {
  const r = await rateLimitResult(key, limit, windowMs);
  return r === "allowed" || (r === "unavailable" && rateLimitFast(key, limit));
}

/** Can email go out today? The preview rule names its test address itself, so it says nothing about accounts. */
async function canMail(email: string): Promise<boolean | null> {
  if (!emailConfigured() || previewBlocks(email)) return false;
  try {
    const admin = createAdminClient();
    if ((await emailsSentToday(admin)) >= dailyEmailLimit()) return false;
    return (await emailsSentToday(admin, new Date(), RESET_SUBJECT)) < FORGOT_ALL_DAY;
  } catch {
    return null;
  }
}

function later(task: () => Promise<void>): void {
  const safe = () => task().catch((e: unknown) => console.error("forgot password:", maskEmails(e instanceof Error ? e.message : String(e))));
  try {
    after(safe);
  } catch {
    void safe(); // outside a request (tests, scripts)
  }
}

/** For one address: when the counter is away nothing is sent, because each new link ends the one before. */
const surely = async (key: string, limit: number, windowMs: number) => (await rateLimitResult(key, limit, windowMs)) === "allowed";

/** "limited": too many questions from this internet address. */
export async function askForLink(email: string, ip: string): Promise<ForgotAnswer | "limited"> {
  if (!(await allowed(`forgot:ip:${ip}`, FORGOT_PER_NETWORK, HOUR))) return "limited";
  const mailed = await canMail(email);
  if (mailed !== false) later(() => sendLink(email));
  return { ok: true, mailed };
}

const COLS = "id, name, role, status, block_reason, expires_at";
type Person = { id: string; name: string | null; role: string | null; status: string | null; block_reason: string | null; expires_at: string | null };

/** After the answer. A second tap within a minute sends no second email: its link would end the first one. */
export async function sendLink(email: string): Promise<void> {
  const not = (why: string) => console.info(`forgot password: no link for ${maskEmails(email)}: ${why}`);
  if (phoneOnly(email)) return not("no email");
  if (!(await surely(`forgot:again:${email}`, 1, MINUTE)) || !(await surely(`forgot:${email}`, FORGOT_PER_ADDRESS, HOUR)) || !(await surely(`forgot:day:${email}`, FORGOT_PER_DAY, 24 * HOUR))) return not("asked too often");
  const admin = createAdminClient();
  const { data, error } = await admin.from("profiles").select(COLS).eq("email", email).maybeSingle();
  if (error) throw new Error(`the account could not be read: ${error.message}`);
  const p = data as Person | null;
  if (!p) return not("no account");
  const state = accountStatus({ removed: isRemovedAccount(p), blocked: p.status === "blocked", expiresAt: p.expires_at, role: p.role });
  if (state === "removed" || state === "locked" || state === "expired") return not(state);
  // No new link for an inbox that sends our emails back: it would end a link that reached the person another way.
  if ((await suppressedAddresses(admin, [email])).size) {
    return logEmailSend(admin, { recipient: email, name: p.name, subject: RESET_SUBJECT, templateId: "credential", status: "failed", errorReason: SKIPPED_BOUNCED, sentAt: null, sentBy: null });
  }
  // Writes the email into the list of sent emails that admins see (email_sends).
  await sendCredentialEmails([email], { admin, appUrl: appUrl(), sendEmail: sendResendEmail, reset: { name: p.name } });
}
