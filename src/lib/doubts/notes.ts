import "server-only";
import { randomUUID } from "node:crypto";
import { stripMarkup } from "@/lib/sanitize";
import { createAdminClient } from "@/lib/supabase/server";
import { sendNotifications } from "@/lib/notify/send";
import { numberAskIn } from "@/lib/profile-number/store";
import { textToHtml } from "@/lib/email/rich-html";
import type { ConcernNotes } from "@/lib/app-api/contract-practise-admin";

/**
 * A private concern, the admins' side: notes only admins read, and closing one without a reply
 * (2027_01_02_concern_notes.sql). Callers check the role first: every admin reads, who may write writes.
 * Notes have their own address and are never part of the conversation a student loads.
 */
type Who = { id: string };
type Done = { error: string | null };
const GONE = "That concern is gone.";
const missing = (e: { code?: string } | null) => e?.code === "42P01" || e?.code === "PGRST205";

async function concern(id: string): Promise<{ user_id: string; status: string } | null> {
  const { data } = await createAdminClient().from("doubts").select("user_id, status, kind").eq("id", id).maybeSingle();
  return data && data.kind === "complaint" ? { user_id: String(data.user_id), status: String(data.status) } : null;
}

/** `ready` false: the table is not there, or this is no private concern. Then no box is shown. */
export async function concernNotes(id: string, canWrite: boolean): Promise<ConcernNotes> {
  const off: ConcernNotes = { v: 1, ready: false, canWrite: false, notes: [] };
  if (!(await concern(id))) return off;
  const db = createAdminClient();
  const { data, error } = await db.from("doubt_notes").select("id, author_id, body, created_at").eq("doubt_id", id).order("created_at", { ascending: true }).limit(200);
  if (error) return off;
  const rows = (data ?? []) as { id: string; author_id: string | null; body: string; created_at: string }[];
  const ids = [...new Set(rows.flatMap((r) => (r.author_id ? [r.author_id] : [])))];
  const { data: people } = ids.length ? await db.from("profiles").select("id, name").in("id", ids) : { data: [] };
  const names = new Map(((people ?? []) as { id: string; name: string | null }[]).map((p) => [p.id, p.name?.trim() || null]));
  return { v: 1, ready: true, canWrite, notes: rows.map((r) => ({ id: r.id, body: r.body, author: (r.author_id && names.get(r.author_id)) || "An admin", createdAt: r.created_at })) };
}

export async function addConcernNote(me: Who, id: string, text: string): Promise<Done> {
  const body = stripMarkup(text).trim().slice(0, 2000);
  if (!body) return { error: "Write the note first." };
  if (!(await concern(id))) return { error: GONE };
  const { error } = await createAdminClient().from("doubt_notes").insert({ id: randomUUID(), doubt_id: id, author_id: me.id, body, created_at: new Date().toISOString() });
  if (!error) return { error: null };
  return { error: missing(error) ? "Notes are not switched on yet." : "The note was not saved. Try again." };
}

const CLOSED_TITLE = "Your message is closed";
const AGAIN = "You can write again in the same place at any time.";

/** Closes a concern that is open. The student is told once, with the reason when there is one, and writing again opens it. */
export async function closeConcern(me: Who, id: string, why: string | null): Promise<Done> {
  const d = await concern(id);
  if (!d) return { error: GONE };
  if (d.status !== "open") return { error: "This is closed already." };
  if (await numberAskIn(id)) return { error: "First decide about the number, here under the message." };
  const reason = stripMarkup(why ?? "").replace(/\s+/g, " ").trim().slice(0, 300) || null;
  const db = createAdminClient();
  const at = new Date().toISOString();
  // Only one of two presses closes it, so the student is told once.
  const shut = await db.from("doubts").update({ status: "solved", solved_reply_id: null, updated_at: at }).eq("id", id).eq("status", "open").select("id");
  if (shut.error) return { error: "It was not closed. Try again." };
  if (!shut.data?.length) return { error: "This is closed already." };
  const kept = await db.from("doubt_closings").insert({ id: randomUUID(), doubt_id: id, reason, closed_by: me.id, closed_at: at });
  if (kept.error && !missing(kept.error)) console.error("concern closing line not kept:", kept.error.code);
  await sendNotifications({
    userIds: [d.user_id],
    title: CLOSED_TITLE,
    html: textToHtml([reason, AGAIN].filter(Boolean).join("\n\n")),
    sentBy: me.id,
    link: `/doubts/${id}`,
    lock: { body: "Open it to read more." },
    pushAs: "doubtReplies",
  }).catch(() => null);
  return { error: null };
}

/** The line the student reads on a concern that was closed without a reply. Not when somebody wrote after it. */
export async function closingOf(id: string, lastReplyAt: string | null): Promise<{ reason: string | null; at: string } | null> {
  const { data, error } = await createAdminClient().from("doubt_closings").select("reason, closed_at").eq("doubt_id", id).order("closed_at", { ascending: false }).limit(1).maybeSingle();
  if (error || !data) return null;
  const at = String(data.closed_at);
  return lastReplyAt && Date.parse(lastReplyAt) > Date.parse(at) ? null : { reason: (data.reason as string | null) ?? null, at };
}
