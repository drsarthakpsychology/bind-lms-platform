/**
 * After "Changed by someone else just now": what was typed here stays, every field that was not touched takes what is
 * saved now. `both` names the fields that were changed on both sides, so the page can say so before the next Save.
 */
export function mergeSeen<T extends object>(seen: T, mine: T, now: T): { value: T; both: (keyof T)[] } {
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const value = { ...now };
  const both: (keyof T)[] = [];
  for (const k of Object.keys(mine) as (keyof T)[]) {
    if (same(mine[k], seen[k])) continue;
    value[k] = mine[k];
    if (!same(now[k], seen[k]) && !same(now[k], mine[k])) both.push(k);
  }
  return { value, both };
}

/** Said in the form. The typed words are still there. */
export const mergedWords = (both: readonly string[] = []): string => `Changed by someone else just now, so nothing is saved yet. What you typed is still here${both.length ? `. They also changed: ${both.join(", ")}` : ""}. Look at it, then save again.`;
