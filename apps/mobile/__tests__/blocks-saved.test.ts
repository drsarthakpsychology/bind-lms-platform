import type { PersistedClient } from "@tanstack/react-query-persist-client";

const mockPost = jest.fn(async (..._a: unknown[]): Promise<unknown> => ({}));
jest.mock("@/auth", () => ({
  api: { post: (...a: unknown[]) => mockPost(...a), put: async () => ({}), del: async () => ({}), get: async () => ({}), forgetHeld: () => undefined, serverNow: () => Date.now() },
  session: { hasTokens: () => true, use: () => null, store: { get: () => ({ phase: "visitor", me: null }), use: () => null, subscribe: () => () => undefined } },
  onSignedOut: () => () => undefined,
  beforeSignOut: () => () => undefined,
}));

/* eslint-disable @typescript-eslint/no-require-imports */
const Q = require("@/api/queries") as typeof import("@/api/queries");
const { fileStorage } = require("@/api/cache-store") as typeof import("@/api/cache-store");
const L = require("@/clinic/log-queue") as typeof import("@/clinic/log-queue");
const { onlineManager } = require("@tanstack/react-query") as typeof import("@tanstack/react-query");
/* eslint-enable @typescript-eslint/no-require-imports */

type Row = { queryKey: unknown[]; queryHash: string; state: { data: unknown; dataUpdatedAt: number; status: string } };
const row = (key: unknown[], data: unknown, at = 1): Row => ({ queryKey: key, queryHash: JSON.stringify(key), state: { data, dataUpdatedAt: at, status: "success" } });
const client = (queries: Row[], mutations: unknown[] = [], buster = "b") => ({ timestamp: 1, buster, clientState: { mutations, queries } }) as unknown as PersistedClient;
const mem = () => {
  const m = new Map<string, string>();
  return { m, getItem: jest.fn(async (k: string) => m.get(k) ?? null), setItem: jest.fn(async (k: string, v: string) => void m.set(k, v)), removeItem: jest.fn(async (k: string) => void m.delete(k)) };
};
const keysOf = (c: PersistedClient | undefined) => (c?.clientState.queries ?? []).map((q) => String(q.queryKey[0]));
const saver = (s: ReturnType<typeof mem>, shape?: string) => Q.createCachePersister(s, "k", 1, () => () => undefined, undefined, shape);
const tick = () => new Promise((r) => setTimeout(r, 5));

describe("what the phone keeps", () => {
  it("lesson text has its own file, written only when some of it changed", async () => {
    const s = mem();
    const p = saver(s);
    const text = row(["section", "m1", "s1"], { t: "read me" });
    await p.persistClient(client([row(["home"], 1), text]));
    await p.flush();
    expect(s.m.get("k")).not.toContain("read me");
    expect(s.m.get("k.text")).toContain("read me");
    s.setItem.mockClear();
    await p.persistClient(client([row(["home"], 2, 2), text]));
    await p.flush();
    expect(s.setItem.mock.calls.map((c) => c[0])).toEqual(["k"]);
    expect(keysOf(await saver(s).restoreClient())).toEqual(["home", "section"]);
  });

  it("a broken reading file never costs the everyday copy", async () => {
    const s = mem();
    s.m.set("k", JSON.stringify(client([row(["home"], 1)])));
    s.m.set("k.text", "{half");
    expect(keysOf(await saver(s).restoreClient())).toEqual(["home"]);
  });

  it("an app update keeps everything when the shape is the same, and only unsent work when it is not", async () => {
    const s = mem();
    s.m.set("k", JSON.stringify(client([row(["home"], 1)], [{ mutationKey: ["write"] }], "shape-1")));
    expect(keysOf(await saver(s, "shape-1").restoreClient())).toEqual(["home"]);
    const moved = await saver(s, "shape-2").restoreClient();
    expect(keysOf(moved)).toEqual([]);
    expect(moved?.clientState.mutations).toHaveLength(1);
    expect(moved?.buster).toBe("shape-2");
  });

  it("signing out removes both files", async () => {
    const s = mem();
    const p = saver(s);
    await p.persistClient(client([row(["home"], 1), row(["section", "a", "b"], 1)]));
    await p.flush();
    await p.removeClient();
    expect([...s.m.keys()]).toEqual([]);
  });
});

describe("the file store", () => {
  const disk = () => {
    const f = new Map<string, string>();
    const api = {
      getInfoAsync: async (p: string) => ({ exists: f.has(p) }),
      readAsStringAsync: async (p: string) => f.get(p)!,
      writeAsStringAsync: jest.fn(async (p: string, v: string) => void f.set(p, v)),
      moveAsync: jest.fn(async ({ from, to }: { from: string; to: string }) => { f.set(to, f.get(from)!); f.delete(from); }),
      deleteAsync: async (p: string) => void f.delete(p),
      makeDirectoryAsync: async () => undefined,
    };
    return { f, api };
  };

  it("holds more than Android's 2 MB row, and takes over the copy an older build left", async () => {
    const { f, api } = disk();
    const old = mem();
    old.m.set("vibha.cache.v1", "old copy");
    const s = fileStorage("dir/", api as never, old);
    expect(await s.getItem("vibha.cache.v1")).toBe("old copy");
    const big = "x".repeat(3_000_000);
    await s.setItem("vibha.cache.v1", big);
    expect(await s.getItem("vibha.cache.v1")).toBe(big);
    expect(old.m.size).toBe(0);
    await s.removeItem("vibha.cache.v1");
    expect(f.size).toBe(0);
    expect(await s.getItem("vibha.cache.v1")).toBeNull();
  });

  it("a phone that dies while saving keeps the last good copy", async () => {
    const { api } = disk();
    const s = fileStorage("dir/", api as never, mem());
    await s.setItem("k", "good");
    api.moveAsync.mockRejectedValueOnce(new Error("died"));
    await expect(s.setItem("k", "half")).rejects.toThrow("died");
    expect(await s.getItem("k")).toBe("good");
  });
});

describe("a case count with no internet", () => {
  afterEach(() => {
    onlineManager.setOnline(true);
    Q.queryClient.getMutationCache().clear();
  });

  it("waits, shows as waiting, keeps only the newest count for a day, then sends it once", async () => {
    onlineManager.setOnline(false);
    L.queueCaseCount({ assignmentId: "a1", cases: 2 });
    await tick();
    L.queueCaseCount({ assignmentId: "a1", cases: 3 });
    L.queueCaseCount({ assignmentId: "a2", cases: 1 });
    await tick();
    expect(mockPost).not.toHaveBeenCalled();
    expect([...L.waitingCases.get()].sort((a, b) => a.assignmentId.localeCompare(b.assignmentId))).toEqual([{ assignmentId: "a1", cases: 3 }, { assignmentId: "a2", cases: 1 }]);
    onlineManager.setOnline(true);
    await Q.queryClient.resumePausedMutations();
    await tick();
    expect(mockPost).toHaveBeenCalledTimes(2);
    expect(mockPost).toHaveBeenCalledWith(L.LOG_PATH, { assignmentId: "a1", cases: 3 }, expect.objectContaining({ key: expect.any(String) }));
    expect(L.waitingCases.get()).toEqual([]);
  });
});
