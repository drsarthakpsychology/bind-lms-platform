import { createHash } from "node:crypto";
import { ApiFail } from "@/lib/app-api/respond";

/**
 * Two admins on the same thing: a page gets `rev` with what it shows, and sends it back with what it saves. When
 * somebody saved in between, the second one is told and nothing is overwritten. An older app sends no `rev` and
 * saves as always. The mark is made from the words themselves, so it needs no column of its own.
 */
export const CHANGED = "Changed by someone else just now. Load it again, then change it.";

const sorted = (v: unknown): unknown => (Array.isArray(v) ? v.map(sorted) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v as Record<string, unknown>).filter(([, x]) => x !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, sorted(x)])) : v);
export const revOf = (shown: unknown): string => createHash("sha256").update(JSON.stringify(sorted(shown)) ?? "").digest("hex").slice(0, 24);

export const changedElsewhere = (): ApiFail => new ApiFail("conflict", CHANGED, { changed: true });
/** `now` is what stands there at this moment. */
export function assertSeen(rev: string | null | undefined, now: unknown): void {
  if (rev && rev !== revOf(now)) throw changedElsewhere();
}
