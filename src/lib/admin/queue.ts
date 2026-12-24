import type { LastReplyBy } from "@/lib/doubts/last-reply";
import { isDoubtWaiting } from "@/lib/doubts/waiting";

/**
 * A queue the admin works through one at a time (doubts to answer, hand-ins
 * to check): where one item sits, and the addresses of its neighbours with
 * the list's filters kept, so "next" means the next row of the list the admin
 * came from. Plain rules, no database.
 */

export type QueuePlace = { index: number; total: number; prevId: string | null; nextId: string | null };

/** `index` is -1 when the item is not in the list (it was just decided and the filter dropped it). */
export function placeIn(ids: readonly string[], id: string): QueuePlace {
  const index = ids.indexOf(id);
  if (index === -1) return { index, total: ids.length, prevId: null, nextId: ids[0] ?? null };
  return { index, total: ids.length, prevId: ids[index - 1] ?? null, nextId: ids[index + 1] ?? null };
}

/** The filters of a list as a query string ("?view=open&cohort=c1"), empty values left out. */
export function keepQuery(params: Record<string, string | null | undefined>): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) p.set(k, v);
  const s = p.toString();
  return s ? `?${s}` : "";
}

/* ------------------------------------------------------------- doubts */

export type DoubtQueueItem = { id: string; kind: "doubt" | "complaint"; status: "open" | "solved" | "hidden"; replies: number; lastReplyBy?: LastReplyBy; title: string; author: string; topic?: string | null; place?: { wrong?: boolean } };
export const DOUBT_VIEWS = ["open", "concerns", "reported", "wrong", "all"] as const;
export type DoubtView = (typeof DOUBT_VIEWS)[number];
export const doubtViewOf = (v: string | null | undefined): DoubtView => ((DOUBT_VIEWS as readonly string[]).includes(v ?? "") ? (v as DoubtView) : "open");

/** The views of Doubts and concerns, and the rows a search and a status leave in the chosen one. */
export function doubtQueue<T extends DoubtQueueItem>(items: readonly T[], opts: { view: DoubtView; q?: string | null; status?: string | null }) {
  const concerns = items.filter((d) => d.kind === "complaint" && d.status !== "hidden");
  // Waiting for the team (src/lib/doubts/waiting.ts), private concerns first.
  const waiting = items.filter(isDoubtWaiting);
  const open = [...waiting.filter((d) => d.kind === "complaint"), ...waiting.filter((d) => d.kind !== "complaint")];
  // "Answer looks wrong", until it is solved.
  const wrong = items.filter((d) => d.place?.wrong && d.status === "open");
  const inView = opts.view === "concerns" ? concerns : opts.view === "open" ? open : opts.view === "wrong" ? wrong : opts.view === "reported" ? [] : items.filter((d) => d.kind === "doubt");
  const needle = (opts.q ?? "").trim().toLowerCase().slice(0, 100);
  const status = ["open", "solved", "hidden"].includes(opts.status ?? "") ? opts.status : null;
  const list = inView.filter((d) => (!status || d.status === status) && (!needle || `${d.title} ${d.author} ${d.topic ?? ""}`.toLowerCase().includes(needle)));
  return { list, concerns: concerns.length, open: open.length, wrong: wrong.length, needle, status };
}
