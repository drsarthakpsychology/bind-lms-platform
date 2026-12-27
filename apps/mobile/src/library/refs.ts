import type { RefIndexItem, RefKind } from "@/api/adapt-learn";

/** Finding a word in the quick reference, on the phone. */
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Rows that match the words, best first: the name, then a name it also goes by, then the summary. */
export function searchRefs(items: RefIndexItem[], words: string, kind: RefKind | "all" = "all"): RefIndexItem[] {
  const q = norm(words);
  const pool = kind === "all" ? items : items.filter((r) => r.kind === kind);
  if (!q) return pool;
  const scored: { r: RefIndexItem; s: number }[] = [];
  for (const r of pool) {
    const label = norm(r.label);
    const aliases = r.aliases.map(norm);
    let s = 0;
    if (label === q || aliases.includes(q)) s = 4;
    else if (label.startsWith(q) || aliases.some((a) => a.startsWith(q))) s = 3;
    else if (label.includes(q) || aliases.some((a) => a.includes(q))) s = 2;
    else if (norm(r.summary).includes(q)) s = 1;
    if (s) scored.push({ r, s });
  }
  return scored.sort((a, b) => b.s - a.s || a.r.label.localeCompare(b.r.label)).map((x) => x.r);
}

/** The entry a glossary word in the text points at, if the index has it. */
export function findRef(items: RefIndexItem[], word: string): RefIndexItem | null {
  const hits = searchRefs(items, word);
  const best = hits[0];
  return best && norm(best.label) === norm(word) ? best : best && best.aliases.map(norm).includes(norm(word)) ? best : (hits.length === 1 ? best : null) ?? null;
}

/** Only an entry whose name (or a name it also goes by) is exactly the word. */
export function exactRef(items: RefIndexItem[], word: string): RefIndexItem | null {
  const w = norm(word);
  if (!w) return null;
  return items.find((r) => norm(r.label) === w || r.aliases.some((a) => norm(a) === w)) ?? null;
}
