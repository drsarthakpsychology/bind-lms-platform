import { slugNum } from "./parse";
import type { Block, ListItem, Section } from "./types";

/**
 * Key words in study notes: a word the writer marks shows its short meaning
 * on tap or hover (web and app). Syntax, for the writers (docs/STUDY_WRITING.md):
 *
 *   [[anhedonia]]                       meaning from a `:::define` box in the
 *                                       same module, else from the glossary
 *   [[anhedonia = losing the ability to enjoy things]]   the writer's meaning
 *   [[could not enjoy food = @anhedonia]]                other words, glossary meaning
 *   [[how fear is learned -> anxiety/1.2]]               a link to another section
 *
 * After `resolveKeywords` every mark in the blocks reads `[[word = meaning]]`.
 * A mark with no meaning anywhere becomes the plain word (a test lists them),
 * and marks in headings, questions, answers and activities become plain words,
 * so a meaning never gives a test answer away.
 */
export const KEYWORD = /\[\[([^[\]]+)\]\]/g;

export type Keyword = { word: string; means: string };
export type SectionLink = { word: string; moduleId: string; sectionId: string };
export type Lookup = (term: string) => string | undefined;

/** A link to another section: `[[words -> module/2.3]]`. Null for a key word. */
export function readLink(inner: string): { word: string; moduleId: string; sectionId: string } | null {
  const m = /^(.+?)\s+->\s+([a-z0-9-]+)\/([a-z0-9.-]+)$/i.exec(inner.trim());
  return m ? { word: m[1].trim(), moduleId: m[2], sectionId: slugNum(m[3]) } : null;
}

export function readKeyword(inner: string): { word: string; means: string } {
  const link = readLink(inner);
  if (link) return { word: link.word, means: "" };
  const at = inner.indexOf(" = ");
  return at < 0 ? { word: inner.trim(), means: "" } : { word: inner.slice(0, at).trim(), means: inner.slice(at + 3).trim() };
}

/** The words only, with every mark taken out. */
export function withoutKeywords(text: string): string {
  return text.replace(KEYWORD, (_, inner: string) => readKeyword(inner).word);
}

export const termKey = (s: string) =>
  s
    .toLowerCase()
    .replace(/\(.*?\)/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** Looks a term up as written, then without a plural ending. */
export function lookupIn(map: ReadonlyMap<string, string>): Lookup {
  return (term) => {
    const k = termKey(term);
    return map.get(k) ?? map.get(k.replace(/s$/, "")) ?? map.get(k.replace(/es$/, "")) ?? map.get(k.replace(/ies$/, "y"));
  };
}

const unmark = (s: string) => withoutKeywords(s).replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(?!\s)(.+?)\*/g, "$1").replace(/\s+/g, " ").trim();

const SHORT = 200;
/** The opening sentence, if it is short enough to sit beside a word. */
export function firstSentence(text: string): string | undefined {
  const t = unmark(text);
  const one = /^.*?[.!?](?=\s+[A-Z]|$)/.exec(t)?.[0] ?? t;
  return one.length <= SHORT ? one : undefined;
}

/** Titles of a module's definition boxes, with the first sentence of each. */
export function definitions(blocks: readonly Block[], into = new Map<string, string>()): Map<string, string> {
  for (const b of blocks) {
    if (b.t === "box" && b.kind === "define" && b.title) {
      const first = b.blocks[0];
      const means = first?.t === "p" && !/^A\.\s/.test(first.text) ? firstSentence(first.text) : undefined;
      const k = termKey(b.title);
      if (means && k && !into.has(k)) into.set(k, means);
    }
    if (b.t === "box" || b.t === "view" || b.t === "qa") definitions(b.blocks, into);
  }
  return into;
}

/** A mark inside bold text stands on its own: `**a [[b]] c**` reads `**a** [[b]] **c**`. */
function outOfBold(text: string): string {
  return text.replace(/\*\*(.+?)\*\*/g, (whole, inner: string) =>
    inner.includes("[[")
      ? inner
          .split(/(\[\[[^[\]]+\]\])/)
          .map((p) => (!p || p.startsWith("[[") ? p : p.replace(/^(\s*)(.*?)(\s*)$/, (_, a: string, mid: string, z: string) => (mid ? `${a}**${mid}**${z}` : a + z))))
          .join("")
      : whole,
  );
}

function resolveText(text: string, find: Lookup, missing: string[]): string {
  if (!text.includes("[[")) return text;
  return outOfBold(text).replace(KEYWORD, (_, inner: string) => {
    const to = readLink(inner);
    if (to) return `[[${unmark(to.word)} -> ${to.moduleId}/${to.sectionId}]]`;
    const k = readKeyword(inner);
    const means = k.means.startsWith("@") ? find(k.means.slice(1)) : k.means || find(k.word);
    if (!means) {
      missing.push(k.word);
      return k.word;
    }
    return `[[${unmark(k.word)} = ${unmark(means).replace(/[[\]]/g, "")}]]`;
  });
}

function mapItems(items: ListItem[], f: (s: string) => string): ListItem[] {
  return items.map((i) => ({ text: f(i.text), ...(i.children ? { children: mapItems(i.children, f) } : {}) }));
}

/** Changes the running text of blocks with `f`, and headings, titles, self-tests and activities with `quiet`. */
export function mapBlockText(blocks: readonly Block[], f: (s: string) => string, quiet: (s: string) => string = f): Block[] {
  const deep = (v: unknown): unknown => (typeof v === "string" ? quiet(v) : Array.isArray(v) ? v.map(deep) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) : v);
  return blocks.map((b): Block => {
    switch (b.t) {
      case "p":
        return { ...b, text: f(b.text) };
      case "ul":
      case "ol":
        return { ...b, items: mapItems(b.items, f) };
      case "table":
        return { ...b, head: b.head.map(quiet), rows: b.rows.map((r) => r.map(f)) };
      case "box":
        return { ...b, ...(b.title ? { title: quiet(b.title) } : {}), blocks: mapBlockText(b.blocks, f, quiet) };
      case "view":
        return { ...b, ...(b.title ? { title: quiet(b.title) } : {}), blocks: mapBlockText(b.blocks, f, quiet) };
      case "qa":
        return { ...b, q: quiet(b.q), blocks: mapBlockText(b.blocks, f, quiet) };
      default:
        return deep(b) as Block;
    }
  });
}

/** Gives every marked word of a module its meaning. `missing` collects marks nobody has explained. */
export function resolveKeywords(sections: Section[], glossary: Lookup, missing: string[] = []): Section[] {
  // Most text has no marks yet: leave those sections exactly as they are.
  const marked = sections.map((s) => JSON.stringify(s.blocks).includes("[["));
  if (!marked.some(Boolean)) return sections;
  const own = new Map<string, string>();
  for (const s of sections) definitions(s.blocks, own);
  const inModule = lookupIn(own);
  const find: Lookup = (t) => inModule(t) ?? glossary(t);
  return sections.map((s, i) => (marked[i] ? { ...s, blocks: mapBlockText(s.blocks, (t) => resolveText(t, find, missing), withoutKeywords) } : s));
}

/**
 * For the app: marks become `word` (which every installed version already draws
 * as a glossary word) and the meanings travel beside the text. A link goes as
 * *italic words*: the app makes the listed ones tappable, older versions
 * simply draw them.
 */
export function keywordsForApp(blocks: readonly Block[]): { blocks: Block[]; words: Keyword[]; links: SectionLink[] } {
  if (!JSON.stringify(blocks).includes("[[")) return { blocks: blocks as Block[], words: [], links: [] };
  const links = new Map<string, SectionLink>();
  const seen = new Map<string, Keyword>();
  const out = mapBlockText(
    blocks,
    (t) =>
      t.replace(KEYWORD, (_, inner: string) => {
        const to = readLink(inner);
        if (to) {
          links.set(to.word, to);
          return `*${to.word}*`;
        }
        const k = readKeyword(inner);
        if (!seen.has(k.word.toLowerCase())) seen.set(k.word.toLowerCase(), k);
        return `\`${k.word}\``;
      }),
    withoutKeywords,
  );
  return { blocks: out, words: [...seen.values()], links: [...links.values()] };
}

/** The same blocks with every key word mark taken out, for screens that only show the words. */
export function plainBlocks(blocks: Block[]): Block[] {
  return JSON.stringify(blocks).includes("[[") ? mapBlockText(blocks, withoutKeywords) : blocks;
}
