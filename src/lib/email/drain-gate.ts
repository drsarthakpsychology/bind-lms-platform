/**
 * Only the live site drains the email queues on a schedule: a preview or
 * development site may share the live database and must never email real
 * people. And there is nothing to do when email is not set up.
 */
export function drainAllowed(env: Record<string, string | undefined> = process.env): { ok: true } | { ok: false; why: string } {
  if (env.VERCEL_ENV !== "production") return { ok: false, why: "not the live site" };
  if (!env.RESEND_API_KEY) return { ok: false, why: "email is not set up" };
  return { ok: true };
}
