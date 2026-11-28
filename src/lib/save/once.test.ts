import { describe, expect, it } from "vitest";
import { makeTestDb } from "@/lib/app-api/test-db";
import { clientKey, insertOnce } from "./once";

const req = (headers: Record<string, string> = {}) => new Request("https://x/api", { method: "POST", headers });

describe("clientKey", () => {
  it("reads the header first, then the body's clientId; refuses odd ones", () => {
    expect(clientKey(req({ "Idempotency-Key": "abc-12345678" }), { clientId: "other-1234" })).toBe("abc-12345678");
    expect(clientKey(req(), { clientId: "wabc-1-xyz" })).toBe("wabc-1-xyz");
    expect(clientKey(req(), { clientId: "short" })).toBeNull();
    expect(clientKey(req(), { clientId: "has space in it" })).toBeNull();
    expect(clientKey(req(), null)).toBeNull();
  });
});

/** quiz_attempts with the pending SQL pasted: client_id unique per student. */
function withIndex() {
  const db = makeTestDb({ quiz_attempts: [] }, [], { quiz_attempts: [["user_id", "client_id"]] });
  const from = db.from;
  // The real message names the index (…_client_id_uniq).
  db.from = (t: string) => {
    const q = from(t) as unknown as { then: (ok: (v: { error: { code?: string; message: string } | null }) => unknown) => unknown };
    const then = q.then.bind(q);
    q.then = (ok) => then((v) => ok(v.error?.code === "23505" ? { ...v, error: { code: "23505", message: 'duplicate key value violates unique constraint "quiz_attempts_client_id_uniq"' } } : v));
    return q as never;
  };
  return db;
}

describe("insertOnce (integrity-10)", () => {
  const row = { user_id: "u1", item_id: "q1", chosen: 1, correct: true };
  it("a retried send is stored once, and both answer success", async () => {
    const db = withIndex();
    const [a, b] = await Promise.all([insertOnce(db, "quiz_attempts", row, "wkey-0001"), insertOnce(db, "quiz_attempts", row, "wkey-0001")]);
    expect(a.error).toBeNull();
    expect(b.error).toBeNull();
    expect([a.duplicate, b.duplicate].filter(Boolean)).toHaveLength(1);
    expect(db.tables.quiz_attempts).toHaveLength(1);
  });
  it("two real attempts (different keys) are both stored", async () => {
    const db = withIndex();
    await insertOnce(db, "quiz_attempts", row, "wkey-0001");
    await insertOnce(db, "quiz_attempts", row, "wkey-0002");
    expect(db.tables.quiz_attempts).toHaveLength(2);
  });
  it("before the SQL is pasted (no client_id column) it stores as before", async () => {
    const db = makeTestDb({ quiz_attempts: [] });
    const from = db.from;
    db.from = (t: string) => {
      const q = from(t) as unknown as Record<string, (...a: unknown[]) => unknown>;
      const ins = q.insert.bind(q);
      q.insert = (p: unknown) =>
        p && typeof p === "object" && "client_id" in p ? { then: (ok: (v: unknown) => unknown) => Promise.resolve({ data: null, error: { code: "PGRST204", message: "Could not find the 'client_id' column of 'quiz_attempts' in the schema cache" } }).then(ok) } : ins(p);
      return q as never;
    };
    expect(await insertOnce(db, "quiz_attempts", row, "wkey-0001")).toEqual({ error: null });
    expect(db.tables.quiz_attempts).toEqual([expect.objectContaining({ item_id: "q1" })]);
    expect(db.tables.quiz_attempts[0]).not.toHaveProperty("client_id");
  });
  it("a different unique clash is still an error", async () => {
    const db = makeTestDb({ quiz_attempts: [{ id: "x", user_id: "u1", item_id: "q1" }] }, [], { quiz_attempts: [["user_id", "item_id"]] });
    expect((await insertOnce(db, "quiz_attempts", row, "wkey-0001")).error).toMatchObject({ code: "23505" });
  });
});
