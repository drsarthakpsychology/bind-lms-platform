/**
 * What a student is asked next. Pure (history, clock and random source come
 * in), so every rule is unit-tested.
 *
 * A round of the mix: up to four questions they got wrong and are due again,
 * up to three new ones from the topics they are weakest in, and the rest new
 * ones spread over every topic. Right answers only come back when nothing new
 * is left at their level.
 */
import { tierOf, type History, type HistoryRow } from "@/lib/history/order";
import type { Card } from "./cards";
import { ROUND, type CardTopic, type QuizTopic, type Stage } from "./types";

export const MAX_AGAIN = 4;
export const MAX_WEAK = 3;
/** A topic is weak under this share of right answers, once there are a few to go by. */
export const WEAK_UNDER = 0.65;
const WEAK_MIN = 4;

/** History by tool. */
export type Books = ReadonlyMap<string, History>;

/** A card's record: its own, else the old whole-set one it belongs to. */
export function rowOf(c: Pick<Card, "tool" | "item" | "parent">, books: Books): HistoryRow | undefined {
  const b = books.get(c.tool);
  return b?.get(c.item) ?? (c.parent ? b?.get(c.parent) : undefined);
}

/** Three good rounds in a row move a student up; one poor round moves them down. Oldest first. */
export const GOOD = 0.8;
export const POOR = 0.4;
export function stageFrom(rounds: readonly { stage: number; score: number }[], start: Stage = 1): Stage {
  let stage: number = start;
  let good = 0;
  for (const r of rounds) {
    if (r.stage !== stage) {
      stage = Math.min(3, Math.max(1, Math.round(r.stage) || 1));
      good = 0;
    }
    good = r.score >= GOOD ? good + 1 : 0;
    if (good >= 3 && stage < 3) {
      stage++;
      good = 0;
    } else if (r.score < POOR && stage > 1) {
      stage--;
      good = 0;
    }
  }
  return stage as Stage;
}

/** Before the first round here: someone who did well in the old games does not start again at the bottom. */
export function startStage(cards: readonly Card[], books: Books): Stage {
  let n = 0;
  let ok = 0;
  for (const c of cards) {
    const r = rowOf(c, books);
    if (r?.ok === null || r === undefined) continue;
    n++;
    if (r.ok) ok++;
  }
  return n >= 40 && ok / n >= 0.75 ? 2 : 1;
}

/** The hardest question asked at a stage. */
const TOP: Record<Stage, number> = { 1: 2, 2: 3, 3: 5 };

export function weakTopics(cards: readonly Card[], books: Books): Set<CardTopic> {
  const n = new Map<CardTopic, [number, number]>();
  for (const c of cards) {
    const r = rowOf(c, books);
    if (!r || r.ok === null) continue;
    const t = n.get(c.topic) ?? [0, 0];
    n.set(c.topic, [t[0] + 1, t[1] + (r.ok ? 1 : 0)]);
  }
  return new Set([...n].filter(([, [seen, ok]]) => seen >= WEAK_MIN && ok / seen < WEAK_UNDER).map(([t]) => t));
}

function shuffle<T>(a: readonly T[], rng: () => number): T[] {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** One from each pile in turn, so a round touches many topics and many kinds of question. */
function interleave<T>(items: readonly T[], keyOf: (t: T) => string): T[] {
  const piles = new Map<string, T[]>();
  for (const x of items) piles.set(keyOf(x), [...(piles.get(keyOf(x)) ?? []), x]);
  const lists = [...piles.values()];
  const out: T[] = [];
  for (let i = 0; out.length < items.length; i++) for (const l of lists) if (i < l.length) out.push(l[i]!);
  return out;
}

/** Same topic (or the same kind, inside one topic) twice running only when nothing else is left. */
export function spread(cards: readonly Card[], keyOf: (c: Card) => string): Card[] {
  const rest = [...cards];
  const out: Card[] = [];
  while (rest.length) {
    const last = out.length ? keyOf(out[out.length - 1]!) : null;
    const i = rest.findIndex((c) => keyOf(c) !== last);
    out.push(rest.splice(Math.max(0, i), 1)[0]!);
  }
  return out;
}

export function pickCards(cards: readonly Card[], opts: { topic: QuizTopic; stage: Stage; books: Books; now: number; rng: () => number; size?: number }): Card[] {
  const { topic, stage, books, now, rng, size = ROUND } = opts;
  const pool = cards.filter((c) => !c.givesAway && (topic === "all" || c.topic === topic));
  const answered = (c: Card) => !c.after || rowOf({ tool: c.tool, item: c.after }, books) !== undefined;
  const tiers: Card[][] = [[], [], [], [], []];
  for (const c of shuffle(pool, rng)) if (answered(c)) tiers[tierOf(rowOf(c, books), now)]!.push(c);

  const out: Card[] = [];
  const groups = new Set<string>();
  const take = (from: readonly Card[], n: number) => {
    let left = n;
    for (const c of from) {
      if (left <= 0 || out.length >= size) return;
      if (groups.has(c.group)) continue;
      groups.add(c.group);
      out.push(c);
      left--;
    }
  };
  const kind = (c: Card) => (topic === "all" ? c.topic : c.tool);
  const due = [...tiers[1]!].sort((a, b) => (rowOf(a, books)?.due ?? 0) - (rowOf(b, books)?.due ?? 0));
  const fits = (c: Card) => c.level <= TOP[stage] && (stage < 3 || c.level >= 2);
  const fresh = tiers[0]!.filter(fits);

  // Start with something new: a round that opens on an old mistake feels like a telling off.
  take(interleave(fresh, kind), 1);
  take(due, MAX_AGAIN);
  if (topic === "all") {
    const weak = weakTopics(cards, books);
    take(interleave(fresh.filter((c) => weak.has(c.topic)), kind), MAX_WEAK);
  }
  take(interleave(fresh, kind), size);
  // Little left at this level: harder or easier new ones, then more of the missed, then the oldest right ones.
  take([...tiers[0]!].sort((a, b) => a.level - b.level), size);
  take(due, size);
  take([...tiers[2]!, ...tiers[3]!], size);
  take([...tiers[4]!].sort((a, b) => (rowOf(a, books)?.at ?? 0) - (rowOf(b, books)?.at ?? 0)), size);

  const [first, ...rest] = out;
  return first ? [first, ...spread(shuffle(rest, rng), kind)] : [];
}
