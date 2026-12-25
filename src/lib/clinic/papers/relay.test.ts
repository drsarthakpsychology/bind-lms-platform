import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/notify/admin-waiting", () => ({ tellAdminsWaiting: () => undefined }));

import { makeTestDb } from "@/lib/app-api/test-db";
import { takePart } from "./relay";
import { PART_BYTES, backupFor, relayAllowed } from "./relay-sign";
import { assertPaperKey, type RelayStore } from "./storage";

const u = (n: number) => `aaaaaaaa-0000-4000-8000-00000000000${n}`;
const KEY = `opd-papers/${u(1)}/${u(2)}/${u(3)}/${u(4)}.pdf`;
const NOW = Date.parse("2026-12-25T09:00:00Z");
beforeAll(() => vi.stubEnv("SESSION_SECRET", "a test secret"));

function world(status = "uploading") {
  const db = makeTestDb({ clinic_case_papers: [{ id: u(4), r2_key: KEY, status }] }, [], {});
  const files = new Map<string, Uint8Array>();
  const store = {
    write: async (k: string, b: Uint8Array) => void files.set(assertPaperKey(k), new Uint8Array(b)),
    read: async (k: string) => files.get(k) ?? null,
    remove: async (k: string) => void files.delete(k),
  } as unknown as RelayStore;
  return { db, files, store };
}
const bytes = (s: string) => new Uint8Array(Buffer.from(s));

describe("a PDF through the website", () => {
  it("the address is for one paper, runs out, and cannot be made up", () => {
    const q = new URL(`https://x${backupFor(u(4), NOW)!.path}`).searchParams;
    const [exp, sig] = [Number(q.get("exp")), q.get("sig")!];
    expect(relayAllowed(u(4), exp, sig, NOW)).toBe(true);
    expect(relayAllowed(u(5), exp, sig, NOW)).toBe(false);
    expect(relayAllowed(u(4), exp + 1000, sig, NOW)).toBe(false);
    expect(relayAllowed(u(4), exp, sig, exp)).toBe(false);
    expect(relayAllowed(u(4), exp, "", NOW)).toBe(false);
    // One request to the site holds at most 4.5 MB.
    expect(PART_BYTES).toBeLessThan(4.4 * 1024 * 1024);
  });

  it("pieces become the whole file in its own place, and the pieces go", async () => {
    const w = world();
    expect(await takePart(w.db, w.store, u(4), 0, 2, bytes("%PDF-1.7 one "), 100)).toEqual({ done: false });
    expect(await takePart(w.db, w.store, u(4), 1, 2, bytes("two"), 100)).toEqual({ done: true });
    expect([...w.files.keys()]).toEqual([KEY]);
    expect(Buffer.from(w.files.get(KEY)!).toString()).toBe("%PDF-1.7 one two");
  });

  it("not a PDF, a missing piece, too big, or a paper already handed in: refused", async () => {
    const w = world();
    await expect(takePart(w.db, w.store, u(4), 0, 1, bytes("a photo"), 100)).rejects.toThrow("not a PDF");
    await expect(takePart(w.db, w.store, u(4), 1, 2, bytes("two"), 100)).rejects.toThrow("did not arrive");
    await takePart(w.db, w.store, u(4), 0, 2, bytes("%PDF-1.7 one "), 100);
    await expect(takePart(w.db, w.store, u(4), 1, 2, bytes("two"), 5)).rejects.toThrow("too big");
    await expect(takePart(world("submitted").db, w.store, u(4), 0, 1, bytes("%PDF-1"), 100)).rejects.toThrow("expired");
  });
});
