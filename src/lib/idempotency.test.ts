import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => null }));

import { ALREADY_SAVED, IDEMPOTENCY_TABLE, KEEP_MS, KEY_REUSED, STALE_MS, STILL_SAVING, idempotencyKey, once, pruneIdempotencyKeys } from "./idempotency";

const KEY = "tap-12345678";
const req = (key?: string) => new Request("https://x.test/w", { method: "POST", headers: key ? { "Idempotency-Key": key } : {} });
let db: TestDb;
let clock: number;
const base = () => ({ userId: "u1", scope: "wall-post", db: db as never, now: () => clock, sleep: async () => undefined });
const rows = () => db.tables[IDEMPOTENCY_TABLE];

beforeEach(() => {
  clock = Date.parse("2026-12-19T10:00:00Z");
  db = makeTestDb({ [IDEMPOTENCY_TABLE]: [] }, [], { [IDEMPOTENCY_TABLE]: [["user_id", "scope", "key"]] });
});

describe("idempotencyKey", () => {
  it("reads the header, then the body field, and ignores malformed keys", () => {
    expect(idempotencyKey(req(KEY))).toBe(KEY);
    expect(idempotencyKey(req(), "body-key-1234")).toBe("body-key-1234");
    expect(idempotencyKey(req(KEY), "body-key-1234")).toBe(KEY);
    expect(idempotencyKey(req("short"))).toBeNull();
    expect(idempotencyKey(req("has spaces in it"))).toBeNull();
    expect(idempotencyKey(req())).toBeNull();
  });
});

describe("once", () => {
  it("the same key sent twice writes once and answers the first result", async () => {
    const write = vi.fn(async () => ({ id: `post-${write.mock.calls.length}` }));
    const a = await once({ ...base(), req: req(KEY), input: { content: "hi" } }, write);
    const b = await once({ ...base(), req: req(KEY), input: { content: "hi" } }, write);
    expect(write).toHaveBeenCalledTimes(1);
    expect(a).toEqual({ id: "post-1" });
    expect(b).toEqual({ id: "post-1" });
    expect(rows()[0]).toMatchObject({ status: "done", user_id: "u1", scope: "wall-post", key: KEY });
  });

  it("no key: every call writes, exactly as before (older app builds)", async () => {
    const write = vi.fn(async () => ({ ok: 1 }));
    await once({ ...base(), req: req() }, write);
    await once({ ...base(), req: req() }, write);
    expect(write).toHaveBeenCalledTimes(2);
    expect(rows()).toEqual([]);
  });

  it("before the SQL step (no table): the write runs, unprotected, and nothing crashes", async () => {
    db = makeTestDb({}, [IDEMPOTENCY_TABLE]);
    const write = vi.fn(async () => "saved");
    expect(await once({ ...base(), req: req(KEY) }, write)).toBe("saved");
    expect(await once({ ...base(), req: req(KEY) }, write)).toBe("saved");
    expect(write).toHaveBeenCalledTimes(2);
  });

  it("no database client at all: the write runs", async () => {
    const write = vi.fn(async () => 1);
    expect(await once({ ...base(), db: null, req: req(KEY) }, write)).toBe(1);
  });

  it("keys are per person and per scope", async () => {
    const write = vi.fn(async () => 1);
    await once({ ...base(), req: req(KEY) }, write);
    await once({ ...base(), userId: "u2", req: req(KEY) }, write);
    await once({ ...base(), scope: "wall-reply:p1", req: req(KEY) }, write);
    expect(write).toHaveBeenCalledTimes(3);
  });

  it("two at once (a double tap): one write, the second waits and gets the same answer", async () => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const write = vi.fn(async () => {
      await gate;
      return { id: "p1" };
    });
    const first = once({ ...base(), req: req(KEY) }, write);
    const second = once({ ...base(), req: req(KEY), sleep: async () => release() }, write);
    expect(await Promise.all([first, second])).toEqual([{ id: "p1" }, { id: "p1" }]);
    expect(write).toHaveBeenCalledTimes(1);
  });

  it("the first is still running after the wait: 409 in plain words, and no second write", async () => {
    rows().push({ user_id: "u1", scope: "wall-post", key: KEY, status: "running", request_hash: null, result: null, created_at: new Date(clock - 1000).toISOString() });
    const write = vi.fn(async () => 1);
    await expect(once({ ...base(), req: req(KEY) }, write)).rejects.toMatchObject({ code: "conflict", message: STILL_SAVING });
    expect(write).not.toHaveBeenCalled();
  });

  it("a write that fails frees the key, so the retry runs", async () => {
    const write = vi.fn<() => Promise<string>>().mockRejectedValueOnce(new Error("network")).mockResolvedValueOnce("saved");
    await expect(once({ ...base(), req: req(KEY) }, write)).rejects.toThrow("network");
    expect(rows()).toEqual([]);
    expect(await once({ ...base(), req: req(KEY) }, write)).toBe("saved");
    expect(write).toHaveBeenCalledTimes(2);
  });

  it("the same key with a different body is refused", async () => {
    const write = vi.fn(async () => 1);
    await once({ ...base(), req: req(KEY), input: { content: "a" } }, write);
    await expect(once({ ...base(), req: req(KEY), input: { content: "b" } }, write)).rejects.toMatchObject({ code: "bad_request", message: KEY_REUSED });
    expect(write).toHaveBeenCalledTimes(1);
  });

  it("a first try that never finished is taken over after five minutes", async () => {
    rows().push({ user_id: "u1", scope: "wall-post", key: KEY, status: "running", request_hash: null, result: null, created_at: new Date(clock - STALE_MS - 1000).toISOString() });
    const write = vi.fn(async () => "second");
    expect(await once({ ...base(), req: req(KEY) }, write)).toBe("second");
    expect(rows()).toHaveLength(1);
    expect(rows()[0].status).toBe("done");
  });

  it("a finished key answers its first result however old it is, and is never run again", async () => {
    const write = vi.fn(async () => write.mock.calls.length);
    expect(await once({ ...base(), req: req(KEY) }, write)).toBe(1);
    for (const later of [25 * 3_600_000, KEEP_MS + 1000, 30 * 86_400_000]) {
      clock += later;
      expect(await once({ ...base(), req: req(KEY) }, write)).toBe(1);
    }
    expect(write).toHaveBeenCalledTimes(1);
    expect(rows()[0].status).toBe("done");
  });

  it("an answer too large to keep: the repeat is rebuilt, or told it was already saved, never written twice", async () => {
    const big = { text: "x".repeat(300 * 1024) };
    const write = vi.fn(async () => big);
    await once({ ...base(), req: req(KEY) }, write);
    expect(rows()[0]).toMatchObject({ status: "done", result: null });
    expect(await once({ ...base(), req: req(KEY), rebuild: async () => ({ text: "fresh" }) }, write)).toEqual({ text: "fresh" });
    await expect(once({ ...base(), req: req(KEY) }, write)).rejects.toMatchObject({ code: "conflict", message: ALREADY_SAVED });
    expect(write).toHaveBeenCalledTimes(1);
  });

  it("a null answer is kept and given back", async () => {
    const write = vi.fn(async () => null);
    await once({ ...base(), req: req(KEY) }, write);
    expect(await once({ ...base(), req: req(KEY) }, write)).toBeNull();
    expect(write).toHaveBeenCalledTimes(1);
  });
});

describe("pruneIdempotencyKeys", () => {
  it("removes keys older than two days, and is quiet before the SQL step", async () => {
    rows().push({ key: "old", created_at: new Date(clock - KEEP_MS - 1000).toISOString() }, { key: "new", created_at: new Date(clock - KEEP_MS + 60_000).toISOString() });
    expect(await pruneIdempotencyKeys(db as never, clock)).toEqual({ ready: true });
    expect(rows().map((r) => r.key)).toEqual(["new"]);
    expect(await pruneIdempotencyKeys(makeTestDb({}, [IDEMPOTENCY_TABLE]) as never, clock)).toEqual({ ready: false });
  });
});
