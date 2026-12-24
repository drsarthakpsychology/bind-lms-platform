import { isDoubtWaiting } from "@/lib/doubts/waiting";

/**
 * Which threads wait for the team, for the student page and installed apps' inbox. The rule is the
 * one every page uses (src/lib/doubts/waiting.ts); this adds why: nobody answered yet, the student
 * who asked wrote last, or it is a private concern no admin has answered.
 */

export type ThreadRow = { id: string; user_id: string; kind: string | null; status: string | null; created_at: string };
export type ReplyRow = { doubt_id: string; user_id: string; hidden?: boolean | null; created_at: string };

export type NeedsReply = { reason: "unanswered" | "student-replied" | "concern"; lastAt: string };

export function threadNeedsReply(thread: ThreadRow, replies: ReplyRow[], adminIds: Set<string>): NeedsReply | null {
  const shown = replies.filter((r) => !r.hidden).sort((a, b) => a.created_at.localeCompare(b.created_at));
  const last = shown.at(-1);
  if (!isDoubtWaiting({ status: thread.status, lastReplyBy: last ? (adminIds.has(last.user_id) ? "faculty" : "student") : null })) return null;
  if (!last) return { reason: "unanswered", lastAt: thread.created_at };
  if (last.user_id === thread.user_id) return { reason: "student-replied", lastAt: last.created_at };
  return { reason: thread.kind === "complaint" ? "concern" : "unanswered", lastAt: last.created_at };
}

/** Group replies by doubt id once, so each thread check is cheap. */
export function groupReplies(replies: ReplyRow[]): Map<string, ReplyRow[]> {
  const by = new Map<string, ReplyRow[]>();
  for (const r of replies) {
    const list = by.get(r.doubt_id);
    if (list) list.push(r);
    else by.set(r.doubt_id, [r]);
  }
  return by;
}

/** Badge text: nothing at 0, the number up to 99, then "99+". */
export function badgeText(n: number): string | null {
  if (!Number.isFinite(n) || n <= 0) return null;
  return n > 99 ? "99+" : String(Math.floor(n));
}
