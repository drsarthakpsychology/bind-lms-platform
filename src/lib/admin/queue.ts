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

export type DoubtQueueItem = { id: string; kind: "doubt" | "complaint"; status: "open" | "solved" | "hidden"; replies: number; lastReplyBy?: LastReplyBy; title: string; author: string; authorId?: string; createdAt?: string; /** When the words that wait were written. */ waitingSince?: string; topic?: string | null; place?: { wrong?: boolean } };
export const DOUBT_VIEWS = ["open", "concerns", "reported", "wrong", "all"] as const;
export type DoubtView = (typeof DOUBT_VIEWS)[number];
export const doubtViewOf = (v: string | null | undefined): DoubtView => ((DOUBT_VIEWS as readonly string[]).includes(v ?? "") ? (v as DoubtView) : "open");

export const doubtKindOf = (v: string | null | undefined): "doubt" | "complaint" | null => (v === "doubt" || v === "complaint" ? v : null);
/** What a list calls one row. A private concern never shows its words outside its own page. */
export const rowTitle = (d: { kind: "doubt" | "complaint"; title: string }): string => (d.kind === "complaint" ? "Private concern" : d.title);
const longestWait = (a: DoubtQueueItem, b: DoubtQueueItem) => (a.waitingSince ?? a.createdAt ?? "").localeCompare(b.waitingSince ?? b.createdAt ?? "");

/** The views of Doubts and concerns, and the rows a search and a status leave in the chosen one. */
export function doubtQueue<T extends DoubtQueueItem>(items: readonly T[], opts: { view: DoubtView; q?: string | null; status?: string | null; /** Only doubts, or only private concerns. */ kind?: "doubt" | "complaint" | null }) {
  // Waiting for the team (src/lib/doubts/waiting.ts), private concerns first, then the longest wait.
  const waiting = items.filter(isDoubtWaiting).sort(longestWait);
  const waits = new Set(waiting);
  // Private concerns: the ones waiting first. The number beside the tab is those, the same as Today's.
  const concerns = [...waiting.filter((d) => d.kind === "complaint"), ...items.filter((d) => d.kind === "complaint" && d.status !== "hidden" && !waits.has(d))];
  const open = [...waiting.filter((d) => d.kind === "complaint"), ...waiting.filter((d) => d.kind !== "complaint")];
  // "Answer looks wrong", until it is solved.
  const wrong = items.filter((d) => d.place?.wrong && d.status === "open");
  const inView = opts.view === "concerns" ? concerns : opts.view === "open" ? open : opts.view === "wrong" ? wrong : opts.view === "reported" ? [] : items.filter((d) => d.kind === "doubt");
  const needle = (opts.q ?? "").trim().toLowerCase().slice(0, 100);
  const status = ["open", "solved", "hidden"].includes(opts.status ?? "") ? opts.status : null;
  const list = inView.filter((d) => (!status || d.status === status) && (!opts.kind || d.kind === opts.kind) && (!needle || (d.kind === "complaint" ? d.author : `${d.title} ${d.author} ${d.topic ?? ""}`).toLowerCase().includes(needle)));
  return { list, concerns: waiting.filter((d) => d.kind === "complaint").length, open: open.length, wrong: wrong.length, needle, status };
}

/**
 * The questions of one student stand together, where the first of them would stand: a private concern on top, then the
 * newest first. One who asked once is a group of one.
 */
export function byStudent<T extends { kind: "doubt" | "complaint"; author: string; authorId?: string; createdAt?: string; waitingSince?: string }>(list: readonly T[]): T[][] {
  const groups = new Map<string, T[]>();
  for (const d of list) {
    const who = d.authorId ?? d.author;
    groups.set(who, [...(groups.get(who) ?? []), d]);
  }
  const at = (d: T) => d.waitingSince ?? d.createdAt ?? "";
  return [...groups.values()].map((g) => [...g].sort((a, b) => Number(b.kind === "complaint") - Number(a.kind === "complaint") || at(b).localeCompare(at(a))));
}

/* -------------------------------------------------------- hand-ins */

/** "To check" is worked from the longest wait; every other list stays newest first. */
export function oldestFirstWhenWaiting<T extends { submitted_at: string | null }>(rows: readonly T[], status: string | null | undefined): T[] {
  return status === "pending" ? [...rows].sort((a, b) => (a.submitted_at ?? "").localeCompare(b.submitted_at ?? "")) : [...rows];
}
