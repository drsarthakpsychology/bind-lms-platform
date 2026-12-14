import type { TaskState } from "@/lib/course/task";

/** What the block shows at once when a send starts, before the server answers. */
export type Optimistic = { state: TaskState; isLate: boolean; linkUrl?: string | null; text?: string | null };

/**
 * How a form tells the "Your task" block about a send: `begin` changes the
 * status at once, `fail` puts it back (the form shows the server's sentence),
 * `done` asks the page for the saved state.
 */
export type SendHooks = {
  begin: (o: Optimistic) => void;
  fail: () => void;
  done: () => void;
};

/** Said when the send never reached the server. */
export const OFFLINE = "Could not send. Check your internet and try again.";

/** A key for the saved hand-in: when it changes, the page has the server's answer. */
export function savedStamp(sub: { state: string; submittedAt: string | null; linkUrl: string | null; text: string | null; files?: unknown[] } | null): string {
  if (!sub) return "none";
  return [sub.state, sub.submittedAt ?? "", sub.linkUrl ?? "", (sub.text ?? "").length, sub.files?.length ?? 0].join("|");
}
