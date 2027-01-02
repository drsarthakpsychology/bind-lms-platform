import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { queuePush, type BellRow } from "@/lib/app-api/push";
import { sandboxRecipients } from "@/lib/test-mode/server";
import { loadRemovedIds } from "@/lib/people/hidden-ids";
import { keepNotice } from "./capture";

/**
 * Bell notices (and phone push) for the clinic: leave decisions, sessions
 * added, moved or cancelled, OPD days published, case log reminders. Same
 * rows as every other notice (src/lib/notify/doubts.ts): each opens at
 * /notifications/<id> with a link to the schedule. Never blocks or fails the
 * action that sent it.
 */
export const CLINIC_LINK = "/clinic";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

type ClinicNotifyInput = { userIds: readonly string[]; title: string; text: string; sentBy: string | null; link?: string; linkLabel?: string; lock?: BellRow["lock"] };

/** How a clinic bell/push send went: `notified` written, `failed` lost to a write error. */
export type ClinicNotifyResult = { notified: number; failed: number };

/**
 * The result-aware send: distinguishes "nobody to tell" (both 0) from "the
 * write failed" (`failed` > 0). Same rows, text and push as `notifyClinic`.
 */
export async function notifyClinicResult(input: ClinicNotifyInput): Promise<ClinicNotifyResult> {
  // Held for Undo (./hold.ts): it is sent, or dropped, a few seconds later.
  if (keepNotice({ via: "clinic", input })) return { notified: new Set(input.userIds).size, failed: 0 };
  // Test mode: only the test student; real notices never reach a test account.
  const allowed = await sandboxRecipients([...new Set(input.userIds)].slice(0, 2000)).catch(() => [] as string[]);
  if (!allowed.length) return { notified: 0, failed: 0 };
  // Someone who has ended is told nothing until they are reopened.
  const removed = await loadRemovedIds().catch(() => new Set<string>());
  const ids = allowed.filter((id) => !removed.has(id));
  if (!ids.length) return { notified: 0, failed: 0 };
  const link = input.link ?? CLINIC_LINK;
  const rows = ids.map((userId) => {
    const id = crypto.randomUUID();
    return {
      id,
      user_id: userId,
      type: "message" as const,
      credential_id: null,
      title: input.title.slice(0, 140),
      body: input.text.slice(0, 500),
      body_html: `<p>${esc(input.text.slice(0, 1000))}</p><p><a href="${link}">${esc(input.linkLabel ?? "Open your schedule")}</a></p>`,
      href: `/notifications/${id}`,
      sent_by: input.sentBy,
    };
  });
  let done = 0;
  try {
    const db = createAdminClient();
    for (let i = 0; i < rows.length; i += 500) {
      const part = rows.slice(i, i + 500);
      const { error } = await db.from("notifications").insert(part);
      if (error) return { notified: done, failed: rows.length - done };
      done += part.length;
    }
    queuePush(rows.map((r) => ({ ...r, link, ...(input.lock ? { lock: input.lock } : {}) })), "messages");
    return { notified: rows.length, failed: 0 };
  } catch {
    return { notified: done, failed: rows.length - done };
  }
}

/**
 * Bell notices (and phone push) for the clinic: leave decisions, sessions
 * added, moved or cancelled, OPD days published, case log reminders. Same
 * rows as every other notice (src/lib/notify/doubts.ts): each opens at
 * /notifications/<id> with a link to the schedule. Never blocks or fails the
 * action that sent it. Returns how many students were told (0 when there is
 * nobody to tell, or the write failed); use `notifyClinicResult` to tell those
 * two cases apart.
 */
export async function notifyClinic(input: ClinicNotifyInput): Promise<number> {
  return (await notifyClinicResult(input)).notified;
}
