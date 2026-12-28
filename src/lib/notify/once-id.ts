import { createHash } from "node:crypto";

/** A stable uuid for a once-only key, so the same key always gives the same batch. */
export function batchIdFor(key: string): string {
  const h = createHash("sha256").update(key).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${((parseInt(h.slice(16, 18), 16) & 0x3f) | 0x80).toString(16)}${h.slice(18, 20)}-${h.slice(20, 32)}`;
}

/** The one row a person can have in a once-only batch: the same batch and person always give the same id. */
export const onceId = (batchId: string, userId: string) => batchIdFor(`${batchId}:${userId}`);
