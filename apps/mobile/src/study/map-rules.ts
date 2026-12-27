import type { MapStateKey, MapTopic } from "@/api/contract";

/** The same order every time for a question (the website seeds by question id), so a retry never reshuffles. */
export function seededOrder(n: number, seed: string): number[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const out = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** One state for a whole topic: the weakest that needs work wins, so the word says what to do. */
export function topicState(t: MapTopic): MapStateKey {
  const live = t.cells.filter((x) => x.hasItems).map((x) => x.state);
  if (!live.length || live.every((s) => s === "new")) return "new";
  if (live.includes("shaky")) return "shaky";
  if (live.includes("decaying")) return "decaying";
  if (live.every((s) => s === "mastered")) return "mastered";
  return "learning";
}
