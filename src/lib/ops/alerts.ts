import "server-only";
import { batchIdFor, sendNotifications } from "@/lib/notify/send";
import { createAdminClient } from "@/lib/supabase/server";

/**
 * What the GitHub checks tell the owner inside admin (the bell, and the phone).
 * The email alerts need two GitHub secrets; without them these notices are the
 * only word that something broke, so they never depend on email.
 */

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function tellAdmins(title: string, lines: string[], once: string): Promise<{ sent: number; error: string | null }> {
  const { data, error } = await createAdminClient().from("profiles").select("id").eq("role", "admin").neq("status", "blocked");
  if (error) return { sent: 0, error: error.message };
  const ids = (data ?? []).map((p) => String(p.id));
  if (!ids.length) return { sent: 0, error: null };
  const r = await sendNotifications({ userIds: ids, title, html: lines.map((l) => `<p>${esc(l)}</p>`).join(""), sentBy: null, batchId: batchIdFor(once) });
  return { sent: r.created, error: r.error };
}

const hour = (now: Date) => now.toISOString().slice(0, 13);
const month = (now: Date) => now.toISOString().slice(0, 7);

/** A scheduled GitHub job failed and could not send its email. One notice per job and hour. */
export function reportJobFailed(what: string, now = new Date()) {
  const line = what.replace(/[\r\n]+/g, " ").trim().slice(0, 200) || "A scheduled job failed";
  return tellAdmins("A scheduled job failed", [line], `ops-failed:${line}:${hour(now)}`);
}

/** The qualities of an uploaded video failed, or take longer than they should. One notice for each try. */
export function reportLateVideo(v: { title: string; failed: boolean; replaces: boolean; once: string }) {
  const what = `${v.replaces ? "The new video of " : ""}"${v.title.slice(0, 200)}" ${v.failed ? "could not be prepared" : "is still being prepared"}.`;
  const now = v.replaces ? "Students keep the old video." : "Students cannot watch it yet.";
  return tellAdmins(v.failed ? "A video could not be prepared" : "A video takes longer than expected", [`${what} ${now} Open the lecture in Courses: there you can try again or use the video as it is.`], `lecture-late:${v.once}${v.failed ? ":failed" : ""}`);
}

/**
 * The hourly website check, sent when the site answers. `failed` is how many
 * checks in a row did not get an answer before this one. `email` is whether
 * the site-down email can be sent at all.
 */
export async function reportUptime(input: { failed: number; email: boolean }, now = new Date()) {
  const errors: string[] = [];
  let sent = 0;
  if (input.failed > 0) {
    const r = await tellAdmins("The website was down", [`${input.failed === 1 ? "One hourly check" : `${input.failed} hourly checks in a row`} got no answer. It works again now.`], `ops-down:${hour(now)}`);
    sent += r.sent;
    if (r.error) errors.push(r.error);
  }
  if (!input.email) {
    const r = await tellAdmins("Site-down emails are off", ["You get no email if the website goes down. To turn it on, open the project on GitHub, then Settings, Secrets and variables, Actions, and add RESEND_API_KEY and ALERT_EMAIL."], `ops-email-off:${month(now)}`);
    sent += r.sent;
    if (r.error) errors.push(r.error);
  }
  return { sent, errors };
}
