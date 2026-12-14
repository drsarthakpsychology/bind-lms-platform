/** Pure: shared by the server (rounds.ts) and the admin screen (to count what was pasted). */

/**
 * Pasted emails: one per line, or separated by commas, spaces or semicolons.
 * Case and spaces are ignored, duplicates dropped, order kept. Pieces with no
 * "@" (a name pasted with the email) are left out.
 */
export function parseEmails(raw: readonly string[]): string[] {
  const out = new Set<string>();
  for (const chunkText of raw) {
    for (const piece of chunkText.split(/[\s,;]+/)) {
      const e = piece.trim().replace(/^[<("'\[]+|[>)"'\].]+$/g, "").toLowerCase();
      if (e && e.includes("@")) out.add(e);
    }
  }
  return [...out].slice(0, 2000);
}

