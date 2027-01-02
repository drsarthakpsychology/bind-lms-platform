import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { stripMarkup } from "@/lib/sanitize";
import { textToHtml } from "@/lib/email/rich-html";
import { batchIdFor, sendNotifications } from "./send";

/** A doubt was hidden: its writer hears it once for each reason, kindly, and open reports about it are closed. Answers whether they were told. Never throws. */
export async function tellHidden(doubtId: string, reason: string, by: string): Promise<boolean> {
  try {
    const db = createAdminClient();
    const { data } = await db.from("doubts").select("user_id, title, kind").eq("id", doubtId).maybeSingle();
    const why = stripMarkup(reason).trim();
    if (!data || !why) return false;
    // Reports of an answer under it stay: they are about somebody else's words. No such column yet: nothing to close.
    await db.from("wall_reports").update({ status: "resolved" }).eq("doubt_id", doubtId).is("doubt_reply_id", null).eq("status", "open");
    if (data.user_id === by) return false;
    // Never the words of a private concern in a notice.
    const concern = data.kind === "complaint";
    const r = await sendNotifications({
      userIds: [String(data.user_id)],
      title: concern ? "Your message is closed for now" : "Your doubt is hidden for now",
      html: textToHtml(concern ? `${why}\n\nNothing else changes for you. You can write to us again.` : `We took "${String(data.title ?? "your doubt")}" off the board.\n\n${why}\n\nNothing else changes for you. You can ask it again in other words.`),
      sentBy: by,
      // A locked phone shows no reason of a private concern.
      ...(concern ? { lock: { body: "Open it to read more." } } : {}),
      batchId: batchIdFor(`doubt-hidden:${doubtId}:${why}`),
    });
    return !r.error && (r.created > 0 || r.alreadySent === true);
  } catch {
    return false;
  }
}
