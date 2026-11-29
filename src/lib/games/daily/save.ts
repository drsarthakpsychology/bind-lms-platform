/**
 * Saving a daily case row safely when two moves arrive at once. Pure, so
 * the website, its tests and the server actions share it ("use server"
 * files may only export async functions).
 */

/** What a move refused as stale says (another move on the same case was saved in between). */
export const STALE_MOVE = "Please try that again.";

/** The version a save writes: now, and always later than the version it replaces (two saves in one millisecond stay apart). */
export function nextVersion(prev: string | null | undefined, now: number = Date.now()): string {
  const p = prev ? Date.parse(prev) : NaN;
  return new Date(Number.isFinite(p) && p >= now ? p + 1 : now).toISOString();
}
