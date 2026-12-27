/** Inline marks of course text: **bold**, *italic*, `term`. Nothing else. */
export type Piece = { text: string; bold?: boolean; italic?: boolean; term?: boolean };

export function parseInline(raw: string): Piece[] {
  // Section text comes from hand-written content: a missing or numeric text must still draw.
  const text = typeof raw === "string" ? raw : typeof raw === "number" ? String(raw) : "";
  const out: Piece[] = [];
  const re = /\*\*(.+?)\*\*|\*(?!\s)(.+?)\*|`(.+?)`/g;
  let at = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > at) out.push({ text: text.slice(at, m.index) });
    if (m[1] !== undefined) out.push({ text: m[1], bold: true });
    else if (m[2] !== undefined) out.push({ text: m[2], italic: true });
    else if (m[3] !== undefined) out.push({ text: m[3], term: true });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}

/** The words only, with the bold, italic and term marks taken out (for a part that takes plain text, and for screen readers). */
export function plainText(raw: string): string {
  return parseInline(raw ?? "")
    .map((p) => p.text)
    .join("");
}
