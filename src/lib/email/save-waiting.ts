import type { SupabaseClient } from "@supabase/supabase-js";
import { sameEmailKey } from "./rank";

export type WaitingEmail = { recipient: string; name: string | null; subject: string; templateId: string; text: string; html?: string | null; sentBy: string | null };

/**
 * Keep an email that today's allowance does not cover. It goes out from
 * "Send waiting emails" in Messages, or with the nightly send. The same email
 * (same words and same links) already waiting for this person is not saved twice. True when it is safe.
 */
export async function saveWaitingEmail(admin: SupabaseClient, e: WaitingEmail): Promise<boolean> {
  const row = { recipient: e.recipient, name: e.name, subject: e.subject, template_id: e.templateId, status: "pending", sent_by: e.sentBy, body_text: e.text, html: e.html ?? null };
  const { data } = await admin.from("email_sends").select("id, recipient, subject, body_text, html, template_id").eq("status", "pending").eq("recipient", e.recipient).eq("subject", e.subject).limit(50);
  if ((data ?? []).some((r) => sameEmailKey(r) === sameEmailKey({ id: "", ...row }))) return true;
  const { error } = await admin.from("email_sends").insert(row);
  if (error) console.error("email queue: could not save a waiting email:", error.message);
  return !error;
}
