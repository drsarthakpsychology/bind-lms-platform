/**
 * The order a question's options are shown in. It changes with each attempt,
 * but a pick is always kept, sent and marked as the option's ORIGINAL place,
 * so older app builds (which show the original order) are marked the same.
 * Pure: the same attempt and question give the same order on the website, in
 * the app and after reopening. The app keeps its own copy in
 * apps/mobile/src/study/option-order.ts (a test holds the two the same).
 */

/** Options that name each other by letter or number, or the assertion and reason set: the whole question stays as written. */
const WHOLE = /\b(options?|statements?) \(?([A-E]|[1-5]|I{1,3}|IV)\b|^(A|R|I{1,3}|IV|\d)(,| and | is | only| true| false)|^(both|neither) (A|I|1|assertion)\b|\bassertion\b.*\breason\b|\b(first|last) (two|three)\b/i;
/** "Both of these", "None of the above": this option keeps its own place, the others mix around it. */
const PINNED = /^(both|all|none|any|neither|either)( of)? (these|those|them|the above|the others?|the options)\b|^(both|all|none|neither)( three| four)?( are| is)?( equally)?( true| false| correct| right| wrong)?\W*$|\b(above|below)\W*$/i;

const plain = (o: string) => o.replace(/^[*_\s"'(]+/, "");

/** A scale of numbers written in order (5%, 10%, 20%, or falling): it reads best as written. */
function isScale(options: readonly string[]): boolean {
  if (options.length < 3) return false;
  const n = options.map((o) => {
    const m = /^\W*?(-?\d[\d,]*(?:\.\d+)?)/.exec(plain(o));
    return m ? Number(m[1].replace(/,/g, "")) : NaN;
  });
  if (n.some(Number.isNaN)) return false;
  return n.every((x, i) => i === 0 || x > n[i - 1]) || n.every((x, i) => i === 0 || x < n[i - 1]);
}

/**
 * The attempt a module test, level check or checkpoint is on: the student and
 * how many times they have finished it. Reopening before Submit is the same
 * attempt (on either device); the next try has the next number.
 */
export function testSitting(student: string | null | undefined, tries: number | undefined): string {
  return `${student ?? ""}:${tries ?? 0}`;
}

export function optionOrder(options: readonly string[], sitting: string, key: string): number[] {
  const order = options.map((_, i) => i);
  if (options.length < 2 || options.some((o) => WHOLE.test(plain(o))) || isScale(options)) return order;
  const free = order.filter((i) => !PINNED.test(plain(options[i])));
  let h = 2166136261;
  const seed = `${sitting}:${key}`;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const next = () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const mixed = [...free];
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  free.forEach((at, k) => (order[at] = mixed[k]));
  return order;
}
