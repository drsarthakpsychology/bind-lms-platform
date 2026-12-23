import type { TableLook } from "./types";

/**
 * How a table is drawn on a phone. On a wide screen every table is a plain
 * ruled table, except "lists".
 *
 *  - compare: a true side by side table that fits the width (short cells).
 *  - lists:   two separate lists that only happen to share a table. The rows
 *             are not pairs, so a phone shows list one, then list two.
 *  - rows:    one block for each row, its first cell as the heading.
 *
 * The writer can choose with a line above the table: {compare}, {lists}, {rows}.
 */

const LIST_PAIRS: [RegExp, RegExp][] = [
  [/^for\b/, /^against\b/],
  [/^pros?\b/, /^cons?\b/],
  [/^strengths?\b/, /^(limits?|limitations?|weakness(es)?)\b/],
  [/^advantages?\b/, /^(disadvantages?|limitations?|limits?)\b/],
  [/^do$/, /^(don.?t|do not)$/],
  [/^serious\b/, /^common\b/],
  [/^common\b/, /^(serious|rare)\b/],
  [/^body\b/, /^mind\b/],
  [/^physical\b/, /^psychological\b/],
  [/^positive$/, /^negative$/],
  [/^raises?\b/, /^lowers?\b/],
  [/^helps?\b/, /^harms?\b/],
  [/\brisk factors?$/, /\bwarning signs?$/],
  [/^what is known\b/, /^what is (concerning|not known|unclear)\b/],
];

/** First headings that mean "the rows are the same question asked of each column". */
const COMPARE_BY = /^(|feature|question|point|dimension|issue|area|aspect|clue|sign|item|measure|age|onset)$/;

const plain = (s: string) => s.replace(/\*/g, "").trim().toLowerCase();
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const longestWord = (s: string) => Math.max(0, ...s.split(/[\s/-]+/).map((w) => w.length));

export function tableLook(head: readonly string[], rows: readonly (readonly string[])[]): TableLook {
  const h = head.map(plain);
  if (h.length === 2 && LIST_PAIRS.some(([a, b]) => a.test(h[0]) && b.test(h[1]))) return "lists";
  const cells = [...rows.flat(), ...head];
  const most = Math.max(0, ...cells.map(words));
  const long = Math.max(0, ...cells.map(longestWord));
  if (h.length === 2) return most <= 12 ? "compare" : "rows";
  if (!COMPARE_BY.test(h[0])) return "rows";
  if (h.length === 3) return most <= 8 && long <= 14 ? "compare" : "rows";
  if (h.length === 4) return most <= 3 && long <= 10 ? "compare" : "rows";
  return "rows";
}
