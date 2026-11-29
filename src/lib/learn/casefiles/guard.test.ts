import { describe, expect, it } from "vitest";
import { CASE_FILES } from "./index";
import { closeCase, openGuarded, startToken, type CfStore, type CfToken } from "./engine";

/** The server's memory of one run, in memory: first claim of a move wins. */
function memory() {
  const slots = new Map<number, string>();
  let closed = false;
  const store: CfStore = {
    slot: async (n, doc) => {
      if (!slots.has(n)) slots.set(n, doc);
      return slots.get(n)!;
    },
    closed: async () => closed,
  };
  return { store, close: () => (closed = true), slots };
}

const f = CASE_FILES[0];
const t0 = startToken("u1", "run1", f);
const tok = (r: Awaited<ReturnType<typeof openGuarded>>): CfToken => {
  if ("error" in r) throw new Error(r.error);
  return r.token;
};

describe("case files: the server remembers the run", () => {
  it("refuses an old token sent again to open more documents", async () => {
    const m = memory();
    let t = t0;
    for (let i = 0; i < f.moves; i++) t = tok(await openGuarded(f, t, f.docs[i].id, m.store));
    expect(await openGuarded(f, t, f.docs[f.moves].id, m.store)).toEqual({ error: "moves" });
    // The start token again, asking for a document not yet seen: refused.
    expect(await openGuarded(f, t0, f.docs[f.moves].id, m.store)).toEqual({ error: "used" });
    // The start token can still show a document that run already opened at that move.
    expect("doc" in (await openGuarded(f, t0, f.docs[0].id, m.store))).toBe(true);
    expect(m.slots.size).toBe(f.moves);
  });
  it("a double-click or retry with the same token opens once and costs one move", async () => {
    const m = memory();
    const [a, b] = await Promise.all([openGuarded(f, t0, f.docs[1].id, m.store), openGuarded(f, t0, f.docs[1].id, m.store)]);
    expect(tok(a)).toEqual(tok(b));
    expect(tok(a).o).toEqual([f.docs[1].id]);
    expect(m.slots.size).toBe(1);
    // Re-opening a document already in the token is free.
    expect(tok(await openGuarded(f, tok(a), f.docs[1].id, m.store)).o.length).toBe(1);
  });
  it("a closed run refuses new documents, even with a token from before the close", async () => {
    const m = memory();
    const t1 = tok(await openGuarded(f, t0, f.docs[0].id, m.store));
    closeCase(f, t1);
    m.close();
    expect(await openGuarded(f, t1, f.docs[1].id, m.store)).toEqual({ error: "closed" });
    expect(await openGuarded(f, t0, f.docs[2].id, m.store)).toEqual({ error: "closed" });
  });
  it("refuses rather than guesses when the run's memory cannot be read", async () => {
    const down: CfStore = { slot: async () => null, closed: async () => null };
    expect(await openGuarded(f, t0, f.docs[0].id, down)).toEqual({ error: "store" });
  });
});
