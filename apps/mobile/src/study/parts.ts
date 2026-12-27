import type { SectionContent } from "@/api/contract";
import { plainText } from "./inline";

/** "The two core symptoms [core]" -> title and tag. */
export function splitTag(text: string): { text: string; tag: "core" | "extra" | null } {
  const m = /\s*\[(core|extra)\]\s*$/.exec(text);
  return m ? { text: text.slice(0, m.index), tag: m[1] as "core" | "extra" } : { text, tag: null };
}

/**
 * The one heading of a part, and the blocks under it. A section saved on the
 * phone before the parts changed still carries the heading inside its blocks:
 * it is taken out here, so it is never printed twice.
 */
export function partHeading(s: Pick<SectionContent, "section" | "chunks">, part: number): { heading: string | null; blocks: SectionContent["chunks"][number]["blocks"] } {
  const chunk = s.chunks[part];
  if (!chunk) return { heading: null, blocks: [] };
  const first = chunk.blocks[0];
  const same = (a: string, b: string) => plainText(splitTag(a).text).trim().toLowerCase() === plainText(b).trim().toLowerCase();
  const blocks = first?.t === "h3" && same(first.text, chunk.title) ? chunk.blocks.slice(1) : chunk.blocks;
  // The section title is already on the page above part one.
  const heading = chunk.quiet || same(chunk.title, s.section.title) ? null : plainText(chunk.title);
  return { heading, blocks };
}
