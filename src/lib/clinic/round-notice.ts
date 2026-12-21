import "server-only";
import { textToHtml } from "@/lib/email/rich-html";
import { notifyClinic } from "@/lib/notify/clinic";
import { batchIdFor, sendNotifications } from "@/lib/notify/send";

/**
 * One OPD notice for one student: the bell notice and phone push, plus the same text by email
 * (owner, 21 Dec 2026: schedule and day moves reach the inbox too). `key` makes it once only:
 * a repeat with the same key sends nothing new. Through the one paced email sender (daily limit,
 * bounced addresses skipped, test accounts never emailed). When that path cannot write the notice
 * (an older database), the plain bell notice still goes. Never throws.
 */
export async function opdNotice(input: { userId: string; title: string; text: string; sentBy: string | null; key: string }): Promise<number> {
  try {
    const html = `${textToHtml(input.text)}<p><a href="/opd">Open OPD</a></p>`;
    const res = await sendNotifications({ userIds: [input.userId], title: input.title, html, sentBy: input.sentBy, alsoEmail: true, batchId: batchIdFor(input.key) });
    if (res.created || res.alreadySent) return res.created;
    // Nobody to reach (a blocked account, or a test account outside test mode): nothing to send.
    if (!res.needsDbStep && !res.created && res.error === "Pick at least one student.") return 0;
    if (res.error) console.warn("opd notice: email path refused, bell only:", res.error);
  } catch (e) {
    console.warn("opd notice: email path failed, bell only:", e instanceof Error ? e.message : e);
  }
  return notifyClinic({ userIds: [input.userId], title: input.title, text: input.text, sentBy: input.sentBy, link: "/opd" });
}
