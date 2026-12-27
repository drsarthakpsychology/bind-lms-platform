import "server-only";
import type { AdminSentMessage, AdminSentPerson } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { allRows, allRowsIn } from "@/lib/db/all-rows";
import { htmlToPlain } from "@/lib/email/rich-html";
import { createAdminClient } from "@/lib/supabase/server";

/** One sent message with the names: who opened it, who tapped I have read it, and how the email copy went. */
const QUIET_MS = 2 * 86_400_000;
type Note = { id: string; user_id: string; title: string; body: string | null; body_html: string | null; created_at: string; read_at: string | null; opened_at?: string | null; ask_read?: boolean; have_read_at?: string | null };
type Mail = { recipient: string; status: string; created_at: string; delivered_at?: string | null; opened_at?: string | null; clicked_at?: string | null; bounced_at?: string | null };

const mailState = (m: Mail | undefined): AdminSentPerson["email"] =>
  !m ? null : m.bounced_at ? "came_back" : m.opened_at || m.clicked_at ? "opened" : m.delivered_at ? "arrived" : m.status === "sent" ? "sent" : m.status === "pending" ? "waiting" : "failed";

export async function sentMessage(batchId: string, now: number, db = createAdminClient()): Promise<AdminSentMessage> {
  const notes = await allRows<Note>(() => db.from("notifications").select("*").eq("batch_id", batchId).order("id"));
  if (notes.error) throw new ApiFail("server_error");
  const rows = notes.data ?? [];
  if (!rows.length) throw new ApiFail("not_found", "That message was not found.");
  const first = rows.reduce((a, r) => (r.created_at < a.created_at ? r : a));
  const people = await allRowsIn<{ id: string; name: string | null; email: string | null }>(rows.map((r) => r.user_id), (c) => db.from("profiles").select("id, name, email").in("id", c).order("id"));
  const by = new Map((people.data ?? []).map((p) => [p.id, p]));
  // The email copy carries the same subject and leaves at the same moment.
  const from = new Date(Date.parse(first.created_at) - 60_000).toISOString();
  const to = new Date(Date.parse(first.created_at) + 60 * 60_000).toISOString();
  const mails = await allRows<Mail>(() => db.from("email_sends").select("*").eq("subject", first.title).in("template_id", ["notification", "nudge"]).gte("created_at", from).lte("created_at", to).order("created_at").order("id"));
  const mailBy = new Map((mails.data ?? []).map((m) => [m.recipient.toLowerCase(), m]));
  const list = rows.map((r): AdminSentPerson => {
    const p = by.get(r.user_id);
    return { userId: r.user_id, name: p?.name ?? null, openedAt: r.opened_at ?? r.read_at, readAt: r.have_read_at ?? null, email: mailState(mailBy.get(String(p?.email ?? "").toLowerCase())) };
  });
  list.sort((a, b) => Number(Boolean(a.openedAt)) - Number(Boolean(b.openedAt)) || (b.openedAt ?? "").localeCompare(a.openedAt ?? "") || (a.name ?? "").localeCompare(b.name ?? ""));
  const opened = list.filter((p) => p.openedAt).length;
  return {
    v: 1,
    batchId,
    title: first.title,
    text: htmlToPlain(first.body_html ?? "") || (first.body ?? ""),
    sentAt: first.created_at,
    askRead: rows.some((r) => r.ask_read === true),
    total: list.length,
    opened,
    read: list.filter((p) => p.readAt).length,
    quiet: opened < list.length && now - Date.parse(first.created_at) >= QUIET_MS,
    people: list,
  };
}
