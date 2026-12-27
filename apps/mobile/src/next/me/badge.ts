import type { Credential, BadgeProgress } from "@/api/contract";

/**
 * The big word on a badge's stamp: the number in its name when it has one ("Seven days in a row" is 7), else its
 * first letters. The whole name always stands beside it or is read aloud.
 */
const NUMBERS: Record<string, string> = { one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10", twenty: "20", thirty: "30", fifty: "50", hundred: "100", first: "1st" };
export function badgeWord(b: Pick<Credential | BadgeProgress, "title">): string {
  const words = b.title.trim().split(/\s+/);
  const digit = /\d+/.exec(b.title)?.[0];
  if (digit) return digit;
  for (const w of words) {
    const n = NUMBERS[w.toLowerCase()];
    if (n) return n;
  }
  const letters = words.filter((w) => /^[a-z]/i.test(w) && w.length > 2).map((w) => w[0]!.toUpperCase());
  return (letters.slice(0, 2).join("") || b.title.slice(0, 2).toUpperCase()).slice(0, 3);
}
