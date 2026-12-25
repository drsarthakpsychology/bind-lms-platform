import "server-only";
import { queuePush, type BellRow } from "@/lib/app-api/push";
import { notifyClinic } from "@/lib/notify/clinic";
import { createAdminClient } from "@/lib/supabase/server";

/** One notice about a call. `toAdmins`: to the admins themselves, who are never filtered out as test accounts. */
export type CallNotice = { userIds: readonly string[]; title: string; text: string; sentBy: string | null; link: string; linkLabel: string; toAdmins?: true };
export type SendNotice = (n: CallNotice) => Promise<unknown>;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

export const sendCallNotice: SendNotice = async (n) => {
  if (!n.toAdmins) return notifyClinic(n);
  const rows = n.userIds.map((userId) => {
    const id = crypto.randomUUID();
    return { id, user_id: userId, type: "message" as const, credential_id: null, title: n.title.slice(0, 140), body: n.text.slice(0, 500), body_html: `<p>${esc(n.text.slice(0, 1000))}</p><p><a href="${n.link}">${esc(n.linkLabel)}</a></p>`, href: `/notifications/${id}`, sent_by: n.sentBy };
  });
  if (!rows.length) return 0;
  const r = await createAdminClient().from("notifications").insert(rows);
  if (r.error) return 0;
  queuePush(rows.map(({ id, user_id, type, title, body, href }): BellRow => ({ id, user_id, type, title, body, href })), "messages");
  return rows.length;
};
