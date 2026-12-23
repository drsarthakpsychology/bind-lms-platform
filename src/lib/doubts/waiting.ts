import type { LastReplyBy } from "./last-reply";

/**
 * Waiting for an answer: open, and the last word is not the VIBHA team's. So a doubt nobody
 * answered waits, one only a classmate answered waits, and one where the student wrote back
 * waits again. Today, the Doubts page, the top bar and the app all ask here.
 */
export function isDoubtWaiting(d: { status: string | null | undefined; lastReplyBy?: LastReplyBy }): boolean {
  return (d.status ?? "open") === "open" && d.lastReplyBy !== "faculty";
}
