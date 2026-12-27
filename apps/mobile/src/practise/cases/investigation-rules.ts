import type { WorkupView } from "../types";

/** Rough confidence, in words. The numbers are only weights for the server's scoring. */
export const CONF = [
  { v: 6, word: "Likely" },
  { v: 3, word: "Possible" },
  { v: 1, word: "Less likely" },
] as const;
export const DEFAULT_CONF = [6, 3, 1];

export function confWord(v: number): string {
  return v >= 5 ? "Likely" : v >= 2 ? "Possible" : "Less likely";
}

/** Rupees with Indian grouping (12,34,567), written out so it never depends on the phone's locale data. */
export function rupees(n: number): string {
  const s = String(Math.max(0, Math.round(n)));
  if (s.length <= 3) return `₹${s}`;
  const head = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `₹${head},${s.slice(-3)}`;
}

export function daysWord(d: number): string {
  return d === 0 ? "same day" : d === 1 ? "next day" : `${d} days`;
}

/** Toggle one pick in a ranked three, keeping each pick's confidence beside it. */
export function toggleRank(rank: string[], conf: number[], id: string): { rank: string[]; conf: number[] } {
  const at = rank.indexOf(id);
  if (at >= 0) return { rank: rank.filter((x) => x !== id), conf: conf.filter((_, i) => i !== at) };
  if (rank.length >= 3) return { rank, conf };
  return { rank: [...rank, id], conf: [...conf, DEFAULT_CONF[rank.length]!] };
}

/** One test's line before it is ordered: price and wait, only when the case has a budget. */
export function testLine(x: NonNullable<WorkupView["tests"]>["items"][number], t: NonNullable<WorkupView["tests"]>): string {
  if (t.budget === null || t.budget === undefined || !x.cost) return x.label;
  const left = t.budget - (t.spent?.rs ?? 0);
  return `${x.label} (${x.cost.rs ? rupees(x.cost.rs) : "no charge"}, result ${daysWord(x.cost.days)}${x.cost.rs > left ? ", more than is left" : ""})`;
}

/** Whether the family can still pay for this test (always, without a budget). */
export function canPay(x: NonNullable<WorkupView["tests"]>["items"][number], t: NonNullable<WorkupView["tests"]>): boolean {
  if (t.budget === null || t.budget === undefined || !x.cost) return true;
  return x.cost.rs <= t.budget - (t.spent?.rs ?? 0);
}
