/**
 * The order a question's options are shown in. It changes with each sitting,
 * but a pick is always kept, sent and marked as the option's ORIGINAL place,
 * so older app builds (which show the original order) are marked the same.
 * Pure. The app keeps its own copy in apps/mobile/src/study/option-order.ts.
 */

/** Options that talk about each other ("Both are true", "None of these") stay as written. */
const KEEP = /^(both|all|none|neither|either)\b|\b(above|below)\W*$|^(A|R|I{1,3}|IV|\d)(,| and | is | only)|\boptions? [A-E1-5]\b/i;

export function optionOrder(options: readonly string[], sitting: string, key: string): number[] {
  const order = options.map((_, i) => i);
  if (options.length < 2 || options.some((o) => KEEP.test(o.replace(/^[*_\s"']+/, "")))) return order;
  let h = 2166136261;
  const seed = `${sitting}:${key}`;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const next = () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
