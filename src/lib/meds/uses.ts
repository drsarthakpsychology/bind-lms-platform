/** Words that keep their capital in the middle of a line. */
const NAMES = /^(Parkinson|Alzheimer|Tourette|Lewy)/;

/** "Depression, panic disorder, OCD": the uses as one line. */
export function usesLine(uses: string[]): string {
  return uses.map((u, i) => (i && /^[A-Z][a-z]/.test(u) && !NAMES.test(u) ? u[0].toLowerCase() + u.slice(1) : u)).join(", ");
}
