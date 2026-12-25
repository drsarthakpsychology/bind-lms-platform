import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * The second road for a case PDF. Some phones and networks cannot reach the
 * file storage at all (a student tried 11 times on 25 Dec 2026), but they do
 * reach this website. The file then comes here in pieces small enough for one
 * request and is put together in the same private place. The address is made
 * with every upload, is signed, belongs to one paper and runs out.
 */
export const PART_BYTES = 3 * 1024 * 1024;
const TTL_MS = 60 * 60_000;
const PATH = "/api/papers/part";

function sign(paperId: string, exp: number): Buffer | null {
  const key = process.env.SESSION_SECRET;
  if (!key) return null;
  return createHmac("sha256", createHmac("sha256", "plms-paper-part-v1").update(key).digest()).update(`${paperId}.${exp}`).digest();
}

/** Where the pieces go, or nothing when this site has no signing secret. */
export function backupFor(paperId: string, now: number): { path: string; partBytes: number } | undefined {
  const exp = now + TTL_MS;
  const sig = sign(paperId, exp);
  return sig ? { path: `${PATH}?paper=${paperId}&exp=${exp}&sig=${sig.toString("base64url")}`, partBytes: PART_BYTES } : undefined;
}

export function relayAllowed(paperId: string, exp: number, sig: string, now: number): boolean {
  if (!Number.isSafeInteger(exp) || exp <= now || exp > now + TTL_MS + 60_000) return false;
  const want = sign(paperId, exp);
  const got = Buffer.from(sig, "base64url");
  return Boolean(want && got.length === want.length && timingSafeEqual(got, want));
}
