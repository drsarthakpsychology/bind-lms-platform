import "server-only";
/**
 * "Test tomorrow on depression": Revise today on ONE Study topic. Every
 * question that reads back to that topic (quick quiz cards and exam
 * questions), missed ones first, then new ones, then the longest unseen.
 */
import { loadHistory } from "@/lib/history/server";
import type { HistoryTool } from "@/lib/history/order";
import { allCards, type Card } from "./cards";
import { findCard } from "./due";
import type { StudyChoice } from "./types";

const moduleOf = (href: string | undefined): string | null => href?.match(/^\/study\/([^/#?]+)/)?.[1] ?? null;
type Ref = { tool: HistoryTool; item: string; group: string; parent?: string };

let decks: Promise<Map<string, Ref[]>> | null = null;
/** Every topic's questions, by Study module. The content only changes with a new version, so it is worked out once. */
const allDecks = () =>
  (decks ??= (async () => {
    const out = new Map<string, Ref[]>();
    const put = (id: string | null, r: Ref) => {
      if (id) (out.get(id) ?? out.set(id, []).get(id)!).push(r);
    };
    for (const c of allCards()) if (!c.givesAway && !c.after) put(moduleOf(c.learn?.href), { tool: c.tool, item: c.item, group: c.group, parent: c.parent });
    const { KEY, learnHrefForQuestion } = await import("@/lib/prep/bank");
    for (const [id, q] of KEY) put(moduleOf(learnHrefForQuestion(q)), { tool: "prep", item: id, group: `prep:${id}` });
    return out;
  })());

/** A round is only worth offering when it can be filled. */
const ENOUGH = 10;
let choices: Promise<StudyChoice[]> | null = null;
/** The Study topics that can be asked, in the course's order, each with its one-page summary when there is one. */
export const studyChoices = (): Promise<StudyChoice[]> =>
  (choices ??= (async () => {
    const [{ MODULES }, { quickNotesForModule }, { noteById }, d] = await Promise.all([import("@/lib/study"), import("@/lib/quick-notes"), import("@/lib/learn/notes"), allDecks()]);
    return MODULES.filter((m) => (d.get(m.id)?.length ?? 0) >= ENOUGH).map((m) => {
      const note = quickNotesForModule(m.id).find((n) => n.type === "summary")?.id ?? (noteById(m.id) ? m.id : null);
      return { id: `study:${m.id}` as const, label: m.title, ...(note ? { note } : {}) };
    });
  })());

/** Missed first, then never asked, then the ones asked longest ago; one question from a group. */
export function orderRefs<T extends { group: string }>(refs: readonly T[], seen: (r: T) => { ok: boolean | null; at: number } | undefined, rng: () => number, size: number): T[] {
  const rank = (r: T): [number, number] => {
    const h = seen(r);
    return h?.ok === false ? [0, h.at] : !h ? [1, 0] : [2, h.at];
  };
  const list = refs.map((r) => ({ r, k: rank(r), x: rng() })).sort((a, b) => a.k[0] - b.k[0] || a.k[1] - b.k[1] || a.x - b.x);
  const used = new Set<string>();
  const out: T[] = [];
  for (const { r } of list) {
    if (used.has(r.group)) continue;
    used.add(r.group);
    out.push(r);
    if (out.length === size) break;
  }
  return out;
}

export async function studyRound(userId: string, topic: string, size: number, rng: () => number): Promise<{ cards: Card[]; missed: (c: Card) => boolean }> {
  const refs = (await allDecks()).get(topic.slice("study:".length)) ?? [];
  const tools = [...new Set(refs.map((r) => r.tool))];
  const books = new Map(await Promise.all(tools.map(async (t) => [t, (await loadHistory(userId, t).catch(() => null))?.map] as const)));
  // Exam questions keep their own record.
  const exam = tools.includes("prep") ? (await import("@/lib/prep/answers").then((m) => m.loadAnswers(userId)).catch(() => null))?.map : undefined;
  const seen = (r: { tool: HistoryTool; item: string; parent?: string }) => {
    const e = r.tool === "prep" ? exam?.get(r.item) : undefined;
    if (e && e.right + e.wrong > 0) return { ok: e.ok, at: Date.parse(e.at) || 0 };
    const b = books.get(r.tool);
    const h = b?.get(r.item) ?? (r.parent ? b?.get(r.parent) : undefined);
    return h ? { ok: h.ok, at: h.at } : undefined;
  };
  const cards = (await Promise.all(orderRefs(refs, seen, rng, size).map((r) => findCard(r.tool, r.item)))).filter((c): c is Card => !!c);
  return { cards, missed: (c) => seen(c)?.ok === false };
}
