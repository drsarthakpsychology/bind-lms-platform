import "server-only";
import type { createAdminClient } from "@/lib/supabase/server";

/**
 * Which of the team's answers a student was told about (table doubt_followups). Two places send that notice,
 * the answer itself and the daily follow-up. Who writes the line first sends it, so one answer is one notice.
 */
type Admin = ReturnType<typeof createAdminClient>;

/** Doubts with a notice still waiting to be opened. */
export async function doubtsWithOpenNotice(admin: Admin, doubtIds: string[]): Promise<Set<string>> {
  if (!doubtIds.length) return new Set();
  const { data } = await admin
    .from("doubt_followups")
    .select("doubt_id, notification_id")
    .in("doubt_id", doubtIds)
    .not("notification_id", "is", null)
    .is("emailed_at", null)
    .is("email_status", null);
  const rows = data ?? [];
  if (!rows.length) return new Set();
  const { data: notes } = await admin.from("notifications").select("id, opened_at, read_at").in("id", rows.map((r) => r.notification_id as string));
  const opened = new Set((notes ?? []).filter((n) => n.opened_at || n.read_at).map((n) => n.id as string));
  return new Set(rows.filter((r) => !opened.has(r.notification_id as string)).map((r) => r.doubt_id as string));
}

/** "mine": send it, then keep or drop. "taken": someone sent it. "off": no such table, so nobody else sends either. */
export async function claimAnswer(admin: Admin, a: { replyId: string; doubtId: string; userId: string }): Promise<"mine" | "taken" | "off"> {
  const { data, error } = await admin
    .from("doubt_followups")
    .upsert({ reply_id: a.replyId, doubt_id: a.doubtId, user_id: a.userId }, { onConflict: "reply_id", ignoreDuplicates: true })
    .select("reply_id");
  return error ? "off" : data?.length ? "mine" : "taken";
}

/** It was sent. `merged`: an earlier notice of this doubt is still unopened, so only that one may become an email. */
export async function keepAnswer(admin: Admin, replyId: string, noticeId: string | null, merged = false): Promise<void> {
  await admin.from("doubt_followups").update({ notification_id: noticeId, notified_at: new Date().toISOString(), ...(merged ? { email_status: "merged" } : {}) }).eq("reply_id", replyId);
}

/** It was not sent: the next run tries again. */
export async function dropAnswer(admin: Admin, replyId: string): Promise<void> {
  await admin.from("doubt_followups").delete().eq("reply_id", replyId);
}
