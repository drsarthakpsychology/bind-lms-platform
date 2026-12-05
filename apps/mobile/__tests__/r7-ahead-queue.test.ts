import type { PersistedClient } from "@tanstack/react-query-persist-client";

import { createLaneQueue, LANE } from "@/api/lanes";
import { MEASURE_WAIT_MS, growFrom, GROW_MS } from "@/motion/grow";

const mockGet = jest.fn();
jest.mock("@/auth", () => ({
  api: { get: (...a: unknown[]) => mockGet(...a), post: async () => ({}), forgetHeld: () => undefined },
  session: { hasTokens: () => true, store: { get: () => ({ phase: "visitor", me: null }), subscribe: () => () => undefined } },
  onSignedOut: () => () => undefined,
  beforeSignOut: () => () => undefined,
}));

/* eslint-disable @typescript-eslint/no-require-imports */
const Q = require("@/api/queries") as typeof import("@/api/queries");
const P = require("@/api/prefetch") as typeof import("@/api/prefetch");
/* eslint-enable @typescript-eslint/no-require-imports */

const flush = async (n = 5) => {
  for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0));
};
const keysOf = (r: { queryKey: readonly unknown[] }[]) => r.map((x) => JSON.stringify(x.queryKey));

/** A job that finishes when told. */
function gate() {
  let open: () => void = () => undefined;
  const p = new Promise<void>((r) => (open = r));
  return { p, open: () => open() };
}

describe("the loading-ahead queue", () => {
  it("runs a few at a time, the next step first, the medicine library last, and waiting costs no time limit", async () => {
    const q = createLaneQueue(2);
    const started: string[] = [];
    const gates: Record<string, ReturnType<typeof gate>> = {};
    const job = (id: string) => () => {
      started.push(id);
      gates[id] = gate();
      return gates[id]!.p;
    };
    q.add("medicines", LANE.heavy, job("medicines"));
    q.add("home", LANE.tabs, job("home"));
    q.add("courses", LANE.tabs, job("courses"));
    q.add("progress", LANE.tabs, job("progress"));
    q.add("next-section", LANE.next, job("next-section"));
    // The first two started at once; the rest wait here, their requests not sent (so no timer running).
    expect(started).toEqual(["medicines", "home"]);
    expect(q.running()).toBe(2);
    expect(q.waiting()).toBe(3);
    gates.home!.open();
    await flush();
    expect(started).toEqual(["medicines", "home", "next-section"]);
    gates.medicines!.open();
    await flush();
    gates["next-section"]!.open();
    await flush();
    expect(started).toEqual(["medicines", "home", "next-section", "courses", "progress"]);
  });

  it("keeps one place per load, moves it up for a better lane, drops it on a tap and clears on sign-out", async () => {
    const q = createLaneQueue(1);
    const started: string[] = [];
    const block = gate();
    q.add("busy", LANE.tabs, () => block.p);
    q.add("a", LANE.heavy, async () => void started.push("a"));
    q.add("b", LANE.tabs, async () => void started.push("b"));
    q.add("a", LANE.next, async () => void started.push("a2"));
    q.add("c", LANE.tabs, async () => void started.push("c"));
    expect(q.waiting()).toBe(3);
    q.drop("c");
    block.open();
    await flush(10);
    expect(started).toEqual(["a", "b"]);
    q.add("d", LANE.tabs, () => gate().p);
    q.add("e", LANE.tabs, async () => void started.push("e"));
    q.clear();
    await flush();
    expect(q.waiting()).toBe(0);
    expect(started).not.toContain("e");
  });

  it("a failing job frees its place", async () => {
    const q = createLaneQueue(1);
    const ran: string[] = [];
    q.add("bad", LANE.tabs, async () => {
      throw new Error("x");
    });
    q.add("good", LANE.tabs, async () => void ran.push("good"));
    await flush();
    expect(ran).toEqual(["good"]);
  });
});

describe("checkpoint and test questions load ahead", () => {
  afterEach(() => {
    Q.queryClient.clear();
    mockGet.mockReset();
  });

  it("a checkpoint address loads its questions; the test address loads the test once the module is here", () => {
    expect(keysOf(P.routeReads("/study/m02/checkpoint/2"))).toEqual(['["checkpoint","m02",2]', '["module","m02"]']);
    expect(keysOf(P.routeReads("/study/m02/test"))).toEqual(['["module","m02"]']);
    Q.queryClient.setQueryData(["module", "m02"], { sections: [{ id: "s1", isTest: false }, { id: "t9", isTest: true }] });
    expect(keysOf(P.routeReads("/study/m02/test"))).toEqual(['["module","m02"]', '["section","m02","t9"]']);
  });

  it("the module answer names the open checkpoints and the test when it is next", () => {
    const m = { next: { kind: "test", target: { screen: "studySection", moduleId: "m02", sectionId: "t9", web: "" } }, checkpoints: [{ n: 1, status: "done" }, { n: 2, status: "ready" }, { n: 3, status: "early" }] };
    expect(P.nextReads(["module", "m02"], m)).toEqual(["/study/m02/t9", "/study/m02/checkpoint/2", "/study/m02/test"]);
    expect(P.nextReads(["home"], { step: { target: { screen: "studyCheckpoint", moduleId: "m02", n: 2, web: "" } } })).toEqual(["/study/m02/checkpoint/2"]);
  });

  it("checkpoint questions stay in memory a few minutes, are never saved to the phone and never refresh under a quiz", () => {
    const o = Q.qo.checkpoint("m02", 2);
    expect(o.staleTime).toBe(Q.CHECKPOINT_KEEP_MS);
    expect(o.gcTime).toBe(Q.CHECKPOINT_KEEP_MS);
    expect(Q.CHECKPOINT_KEEP_MS).toBeLessThanOrEqual(10 * 60_000);
    expect(o.refetchOnMount).toBe(false);
    expect(o.refetchOnWindowFocus).toBe(false);
    const save = Q.persistOptions.dehydrateOptions.shouldDehydrateQuery;
    expect(save({ queryKey: ["checkpoint", "m02", 2], state: { status: "success" } })).toBe(false);
    expect(save({ queryKey: ["library", "medicines"], state: { status: "success" } })).toBe(false);
    expect(save({ queryKey: ["home"], state: { status: "success" } })).toBe(true);
  });

  it("a guessed load goes through the queue, a tap goes at once", async () => {
    mockGet.mockImplementation(() => new Promise(() => undefined));
    for (let i = 0; i < 6; i++) P.guessRoute(`/study/g${i}`);
    expect(mockGet).toHaveBeenCalledTimes(3);
    P.prefetchRoute("/study/tapped");
    expect(mockGet).toHaveBeenCalledTimes(4);
    expect(mockGet).toHaveBeenLastCalledWith("/study/modules/tapped");
    P.ahead.clear();
  });
});

describe("the cache copy on the phone", () => {
  const q = (key: unknown[], at: number, size: number) => ({ queryKey: key, queryHash: JSON.stringify(key), state: { data: "x$&'".repeat(size), dataUpdatedAt: at, status: "success" } });
  const client = (queries: ReturnType<typeof q>[]) => ({ timestamp: 1, buster: "b", clientState: { mutations: [{ state: { x: '"queries":["__vibha_queries__"]' } }], queries } }) as unknown as PersistedClient;

  it("is written as text once, with the same choice as before", () => {
    const small = client([q(["home"], 0, 10), q(["section", "m1", "s1"], 1, 10)]);
    expect(Q.serializeCache(small)).toBe(JSON.stringify(small));
    const big = client([q(["section", "m1", "s1"], 1, 100), q(["home"], 0, 100), q(["section", "m1", "s2"], 3, 100), q(["section", "m1", "s3"], 2, 100)]);
    const text = Q.serializeCache(big, 1500);
    expect(text.length).toBeLessThanOrEqual(1500);
    expect(JSON.parse(text)).toEqual(JSON.parse(JSON.stringify(Q.fitCache(big, 1500))));
  });

  it("is saved at most every few seconds with the latest copy, at once on flush, and never after a remove", async () => {
    jest.useFakeTimers();
    try {
      const store = new Map<string, string>();
      const storage = { getItem: async (k: string) => store.get(k) ?? null, setItem: jest.fn(async (k: string, v: string) => void store.set(k, v)), removeItem: async (k: string) => void store.delete(k) };
      const p = Q.createCachePersister(storage, "k", Q.SAVE_EVERY_MS);
      expect(Q.SAVE_EVERY_MS).toBeGreaterThanOrEqual(5000);
      expect(Q.SAVE_EVERY_MS).toBeLessThanOrEqual(10_000);
      await p.persistClient(client([q(["home"], 0, 1)]));
      await p.persistClient(client([q(["home"], 5, 1)]));
      expect(storage.setItem).not.toHaveBeenCalled();
      jest.advanceTimersByTime(Q.SAVE_EVERY_MS);
      await p.flush();
      expect(storage.setItem).toHaveBeenCalledTimes(1);
      expect((await p.restoreClient())?.clientState.queries[0]?.state.dataUpdatedAt).toBe(5);
      // Leaving the front: written now.
      await p.persistClient(client([q(["home"], 9, 1)]));
      await p.flush();
      expect(storage.setItem).toHaveBeenCalledTimes(2);
      // Signed out: a waiting copy is never written afterwards.
      await p.persistClient(client([q(["home"], 10, 1)]));
      await p.removeClient();
      jest.advanceTimersByTime(Q.SAVE_EVERY_MS * 2);
      await p.flush();
      expect(storage.setItem).toHaveBeenCalledTimes(2);
      expect(await p.restoreClient()).toBeUndefined();
    } finally {
      jest.useRealTimers();
    }
  });
});

describe("a card opening", () => {
  it("opens within about 250 ms, even when the card never says where it is", () => {
    jest.useFakeTimers();
    try {
      const open = jest.fn();
      growFrom({ current: { measureInWindow: () => undefined } }, open);
      jest.advanceTimersByTime(MEASURE_WAIT_MS);
      expect(open).toHaveBeenCalledTimes(1);
      expect(MEASURE_WAIT_MS + GROW_MS).toBeLessThanOrEqual(260);
    } finally {
      jest.useRealTimers();
    }
  });
});
