import { weekOf } from "@/lib/leagues/week";

/**
 * The new points rule (Kavya, 26 Dec 2026), out of 100 each week:
 *
 *   right     50   right answers: hard 4, medium 2, easy 1, the same question once a week
 *   fixed     25   a question that was wrong and is right on a later day: hard 5, medium 3, easy 2
 *   helping   25   5 for a classmate's doubt answered, 5 more when it helped or solved it
 *
 * Attendance and patient cases never give points. Off until switched on
 * (switch "points_v2"); counted beside the old rule so both can be compared. Pure.
 */
export const PART2 = {
  right: { max: 50, hard: 4, medium: 2, easy: 1 },
  fixed: { max: 25, hard: 5, medium: 3, easy: 2 },
  helping: { max: 25, answer: 5, helped: 5 },
} as const;
export type Part2 = keyof typeof PART2;
export const POINTS_TABLE_2: readonly { key: Part2; title: string; line: string; max: number }[] = [
  { key: "right", title: "Right answers", line: "Hard question 4, medium 2, easy 1. The same question counts once a week.", max: PART2.right.max },
  { key: "fixed", title: "Mistakes fixed", line: "A question you had wrong, answered right on a later day: hard 5, medium 3, easy 2.", max: PART2.fixed.max },
  { key: "helping", title: "Helping others", line: "5 for answering a classmate's doubt, 5 more when it helped.", max: PART2.helping.max },
];
export const POINTS_NOTES_2: readonly string[] = ["Every week starts at zero on Monday.", "Attendance and OPD cases do not give points."];

export type Level = 1 | 2 | 3;
export type Fact2 =
  | { kind: "right" | "fixed"; user: string; day: string; item: string; level: Level }
  /** A classmate's doubt answered; `item` is the doubt, so several answers to it count once. */
  | { kind: "help"; user: string; day: string; item: string; helped: boolean };
export type Week2 = Record<Part2, number> & { total: number };
export type Weeks2 = Map<string, Map<string, Week2>>;

const worth = (t: { hard: number; medium: number; easy: number }, l: Level) => (l === 3 ? t.hard : l === 2 ? t.medium : t.easy);

export function tally2(facts: Iterable<Fact2>, today: string): Weeks2 {
  type Raw = { right: Map<string, number>; fixed: Map<string, number>; helping: Map<string, number> };
  const raw = new Map<string, Map<string, Raw>>();
  for (const f of facts) {
    if (!f.user || !/^\d{4}-\d{2}-\d{2}$/.test(f.day) || f.day > today) continue;
    const week = weekOf(f.day);
    let people = raw.get(week);
    if (!people) raw.set(week, (people = new Map()));
    let w = people.get(f.user);
    if (!w) people.set(f.user, (w = { right: new Map(), fixed: new Map(), helping: new Map() }));
    // One entry for each question (or doubt) and week: the same one again adds nothing.
    if (f.kind === "help") w.helping.set(f.item, Math.max(w.helping.get(f.item) ?? 0, PART2.helping.answer + (f.helped ? PART2.helping.helped : 0)));
    else w[f.kind].set(f.item, worth(PART2[f.kind], f.level));
  }
  const sum = (m: Map<string, number>, max: number) => Math.min(max, [...m.values()].reduce((a, b) => a + b, 0));
  return new Map(
    [...raw].map(([week, people]) => [
      week,
      new Map(
        [...people].map(([u, r]) => {
          const p = { right: sum(r.right, PART2.right.max), fixed: sum(r.fixed, PART2.fixed.max), helping: sum(r.helping, PART2.helping.max) };
          return [u, { ...p, total: p.right + p.fixed + p.helping }];
        }),
      ),
    ]),
  );
}
