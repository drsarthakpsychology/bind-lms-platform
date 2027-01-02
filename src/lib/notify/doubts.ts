import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { queuePush } from "@/lib/app-api/push";
import { queueAdminPush } from "@/lib/app-api/admin-push";
import type { PushKind } from "@/lib/app-api/prefs";
import { sandboxRecipients } from "@/lib/test-mode/server";
import { claimAnswer, doubtsWithOpenNotice, dropAnswer, keepAnswer } from "./answer-log";

/**
 * Bell notifications for the doubts board, both directions:
 * - a student posts a doubt or a private concern: every admin gets one
 *   (for a concern it says only that, never who or what);
 * - the student writes again on a private concern: every admin gets one too;
 * - someone answers a doubt: the person who asked gets one.
 * Each opens at /notifications/<id> (which marks it read) with a link to the
 * thread. Never blocks the post: any failure is swallowed.
 */
/** What a student sees when their private concern is answered: nothing of what it is about. */
export const CONCERN_ANSWERED = "The VIBHA team replied to your message";

type Row = { id: string; user_id: string; type: "message"; credential_id: null; title: string; body: string; body_html: string; href: string; sent_by: string | null };
/** A tap on the phone opens the thread itself, not the notice about it. */
type Notice = { row: Row; link: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

function row(userId: string, title: string, text: string, link: string, linkLabel: string, sentBy: string | null): Notice {
  const id = crypto.randomUUID();
  const made: Row = {
    id,
    user_id: userId,
    type: "message",
    credential_id: null,
    title: title.slice(0, 140),
    body: text.slice(0, 500),
    body_html: `${text ? `<p>${esc(text.slice(0, 1000))}</p>` : ""}<p><a href="${link}">${linkLabel}</a></p>`,
    href: `/notifications/${id}`,
    sent_by: sentBy,
  };
  return { row: made, link };
}

async function nameOf(userId: string): Promise<string | null> {
  try {
    const { data } = await createAdminClient().from("profiles").select("name").eq("id", userId).maybeSingle();
    const n = data?.name;
    return typeof n === "string" && n.trim() ? n.trim() : null;
  } catch {
    return null;
  }
}

/** True when it was written. */
async function insert(all: Notice[], push: PushKind, forAdmins?: { id: string }): Promise<boolean> {
  if (!all.length) return false;
  try {
    // A test student's doubt tells only its own admin; real notices never reach a test account.
    const allowed = new Set(await sandboxRecipients(all.map((r) => r.row.user_id)));
    const mine = all.filter((r) => allowed.has(r.row.user_id));
    if (!mine.length) return false;
    const written = await createAdminClient().from("notifications").insert(mine.map((r) => r.row));
    if (written?.error) return false;
    const rows = mine.map((r) => ({ ...r.row, link: r.link }));
    // The same notice on the phone (Vibha Psychology app); never blocks the post.
    // Admins get it only when their "new doubts" phone notice is on.
    try {
      if (forAdmins) await queueAdminPush(rows, "new_doubt", forAdmins.id);
      else queuePush(rows, push);
    } catch {
      // The bell has it: a missed phone notice is not worth an error.
    }
    return true;
  } catch {
    // The post itself already succeeded; a missed bell is not worth an error.
    return false;
  }
}

/** A student posted a doubt or a private concern, or wrote again on one (`again`): tell every admin. */
export async function notifyAdminsOfDoubt(input: { doubtId: string; title: string; body: string; kind: string; askerId: string; again?: boolean }) {
  try {
    const { data } = await createAdminClient().from("profiles").select("id").eq("role", "admin").neq("status", "blocked");
    const admins = (data ?? []).map((p) => String(p.id)).filter((id) => id !== input.askerId);
    const link = `/doubts/${input.doubtId}`;
    // A private concern shows on a locked phone too: no name and none of the student's words, only that it is there.
    if (input.kind === "complaint") return void (await insert(admins.map((id) => row(id, input.again ? "New words on a private concern" : "A private concern", "", link, "Open it", input.askerId)), "messages", { id: input.doubtId }));
    const who = (await nameOf(input.askerId)) ?? "A student";
    const text = `${who} posted a doubt: ${input.title}. ${input.body}`.trim();
    await insert(admins.map((id) => row(id, `New doubt: ${input.title}`, text, link, "Open the doubt", input.askerId)), "messages", { id: input.doubtId });
  } catch {
    // ignore
  }
}

/**
 * Someone answered a doubt: tell the person who asked (not when they answer themselves).
 * `teamReplyId`: the team's answer. It is written down as told, so the daily follow-up never tells it again.
 */
export async function notifyAskerOfReply(input: { doubtId: string; replierId: string; body: string; teamReplyId?: string }) {
  try {
    const admin = createAdminClient();
    const { data } = await admin.from("doubts").select("user_id, title, kind").eq("id", input.doubtId).maybeSingle();
    if (!data || data.user_id === input.replierId) return;
    const to = String(data.user_id);
    const link = `/doubts/${input.doubtId}`;
    const notice = async (): Promise<Notice> => {
      // A private concern: the student's phone may lie open too, so neither its title nor the answer is in the notice.
      if (data.kind === "complaint") return row(to, CONCERN_ANSWERED, "", link, "Read the reply", input.replierId);
      const who = (await nameOf(input.replierId)) ?? "Someone";
      const title = String(data.title ?? "your doubt");
      return row(to, `New answer: ${title}`, `${who} answered your doubt "${title}": ${input.body}`, link, "Read the answer", input.replierId);
    };
    if (!input.teamReplyId) return void (await insert([await notice()], "doubtReplies"));
    const open = (await doubtsWithOpenNotice(admin, [input.doubtId]).catch(() => new Set<string>())).size > 0;
    const claim = await claimAnswer(admin, { replyId: input.teamReplyId, doubtId: input.doubtId, userId: to });
    if (claim === "taken") return;
    const n = await notice();
    const told = await insert([n], "doubtReplies");
    if (claim === "off") return;
    if (told) await keepAnswer(admin, input.teamReplyId, n.row.id, open);
    else await dropAnswer(admin, input.teamReplyId);
  } catch {
    // ignore
  }
}
