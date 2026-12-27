/**
 * An impatient student with a weak connection: a write that was on its way when the app closed is sent after the
 * restart, once; and nothing of one person ever goes out under the next person's name.
 */
import { dehydrate, hydrate } from "@tanstack/react-query";

const mockPost = jest.fn();
jest.mock("@/auth", () => {
  const out = new Set<() => void>();
  return {
  out,
  api: { post: (...a: unknown[]) => mockPost(...a), put: jest.fn(), del: jest.fn(), get: jest.fn(), forgetHeld: jest.fn() },
  beforeSignOut: () => undefined,
  onSignedOut: (fn: () => void) => void out.add(fn),
  session: { hasTokens: () => true, store: { get: () => ({ me: { id: "u1" } }), subscribe: () => () => undefined } },
  useSession: () => null,
  };
});

import { ApiFailure } from "@/api/errors";
import { createCachePersister, persistOptions, queryClient } from "@/api/queries";
import { onRefusedLater, queueWrite, resumeWrites } from "@/api/queued";
import { afterRestart, takeUnsure, UNSURE_KEPT_MS } from "@/api/resend";

const tick = () => new Promise((r) => setTimeout(r, 20));
const never = () => new Promise(() => undefined);
const asKept = () => dehydrate(queryClient, { shouldDehydrateQuery: () => false, shouldDehydrateMutation: persistOptions.dehydrateOptions.shouldDehydrateMutation });

beforeEach(() => {
  mockPost.mockReset();
  queryClient.clear();
});

it("a tap on its way when the app closed is kept and sent again under the same name", async () => {
  mockPost.mockImplementationOnce(never);
  void queueWrite({ method: "POST", path: "/clinic/opd/day", body: { action: "reached", clientId: "tap-00001" }, scope: "opd-day" });
  await tick();
  const mem = new Map<string, string>();
  const storage = { getItem: async (k: string) => mem.get(k) ?? null, setItem: async (k: string, v: string) => void mem.set(k, v), removeItem: async (k: string) => void mem.delete(k) };
  const disk = createCachePersister(storage as never, "t");
  await disk.persistClient({ timestamp: Date.now(), buster: "", clientState: asKept() });
  await disk.flush();
  // The app is closed and opened again.
  queryClient.clear();
  mockPost.mockResolvedValue({ ok: true });
  hydrate(queryClient, (await disk.restoreClient())!.clientState);
  await resumeWrites();
  expect(mockPost).toHaveBeenCalledTimes(2);
  expect(mockPost.mock.calls[1]).toEqual(mockPost.mock.calls[0]);
  expect(asKept().mutations).toHaveLength(0);
});

describe("what may have arrived already is sent again only where the server keeps it once", () => {
  const kept = (path: string, body: object = {}, over: object = {}) => ({ state: { isPaused: false, failureCount: 0, submittedAt: 0, variables: { method: "POST", path, body, key: "w-00000001" }, ...over } });
  const goes = (m: ReturnType<typeof kept>, once: string[] = [], now = 1000) => afterRestart([m], once, now).again.length === 1;

  it("on the list: sent, but not after two days", () => {
    expect(goes(kept("/doubts"))).toBe(true);
    expect(goes(kept("/clinic/opd/day", { clientId: "t-0000001" }))).toBe(true);
    expect(goes(kept("/clinic/leave", { clientId: "t-0000001" }))).toBe(true);
    expect(goes(kept("/admin/doubts/d1/reply"))).toBe(true);
    // A question and a finished attempt go at any age, everything else that may have arrived stops after 40 hours.
    for (const path of ["/doubts", "/practise/records/quiz", "/practise/records/osce", "/practise/records/judgment"]) expect(goes(kept(path), [], UNSURE_KEPT_MS * 5)).toBe(true);
    expect(goes(kept("/admin/doubts/d1/reply"), [], UNSURE_KEPT_MS + 1)).toBe(false);
  });
  it("not on the list, or without its own name: never", () => {
    for (const p of ["/admin/messages", "/clinic/online", "/notifications/read-all", "/something/new"]) expect(goes(kept(p), ["lab", "competency"])).toBe(false);
    expect(goes(kept("/notifications/read-all"), ["read-all"])).toBe(true);
    expect(goes(kept("/clinic/online", { clientId: "t-0000001" }), ["online"])).toBe(true);
    expect(goes(kept("/clinic/leave"))).toBe(false);
  });
  it("a finished practice is sent; the one for the day only on that day", () => {
    for (const k of ["osce", "mse", "formulation", "quiz", "judgment", "clinic"]) expect(goes(kept(`/practise/records/${k}`))).toBe(true);
    expect(goes(kept("/practise/records/clinic"), [], 30 * 3_600_000)).toBe(false);
  });
  it("lab, casebook and competency: only when the server said that it keeps them once", () => {
    for (const p of ["/lab/e1/run", "/casebook/c1/done", "/practise/records/competency"]) {
      expect(goes(kept(p))).toBe(false);
      expect(goes(kept(p), ["lab", "competency"])).toBe(true);
    }
  });
  it("waiting without a try is always sent; waiting after a try counts as tried", () => {
    expect(goes(kept("/admin/messages", {}, { isPaused: true }), [], UNSURE_KEPT_MS * 2)).toBe(true);
    expect(goes(kept("/admin/messages", {}, { isPaused: true, failureCount: 1 }))).toBe(false);
  });
});

it("a try that found no way to the server is not a try; one that may have arrived is", async () => {
  jest.useFakeTimers();
  try {
    const one = async (details: Record<string, unknown>) => {
      queryClient.clear();
      mockPost.mockReset().mockRejectedValueOnce(new ApiFailure("network", "No internet", 0, details)).mockImplementation(never);
      void queueWrite({ method: "POST", path: "/admin/messages", body: { title: "Hall" } }).catch(() => undefined);
      await jest.advanceTimersByTimeAsync(5);
      return afterRestart(asKept().mutations as never[], []);
    };
    expect((await one({ sent: false })).again).toHaveLength(1);
    expect((await one({})).unsure).toHaveLength(1);
  } finally {
    jest.useRealTimers();
  }
});

it("damaged entries on the phone never stop the app from opening", async () => {
  const good = { mutationKey: ["write"], state: { isPaused: true, status: "pending", submittedAt: 1, variables: { method: "POST", path: "/doubts", key: "w-00000001" } } };
  const bad = [null, 5, {}, { state: null }, { state: {} }, { state: { isPaused: false, variables: null } }, { state: { isPaused: false, submittedAt: 1, variables: { path: 7 } } }];
  const text = JSON.stringify({ timestamp: Date.now(), buster: "", clientState: { queries: [], mutations: [...bad, good] } });
  const disk = createCachePersister({ getItem: async (k: string) => (k === "t3" ? text : null), setItem: async () => undefined, removeItem: async () => undefined } as never, "t3");
  const back = (await disk.restoreClient())!;
  expect(() => hydrate(queryClient, back.clientState)).not.toThrow();
  expect(back.clientState.mutations).toContainEqual(good);
  mockPost.mockResolvedValue({ ok: true });
  await resumeWrites();
  expect(mockPost.mock.calls.filter((c) => c[0] === "/doubts")).toHaveLength(1);
});

it("a write that is not sorted is stopped while it is being built", () => {
  expect(() => queueWrite({ method: "POST", path: "/something/new" })).toThrow("not sorted");
});

it("a case that was on its way is not posted again, and is told", async () => {
  mockPost.mockImplementationOnce(never);
  void queueWrite({ method: "POST", path: "/casebook/c1/done", body: { right: 1, total: 2 } });
  await tick();
  const mem = new Map<string, string>();
  const storage = { getItem: async (k: string) => mem.get(k) ?? null, setItem: async (k: string, v: string) => void mem.set(k, v), removeItem: async (k: string) => void mem.delete(k) };
  const disk = createCachePersister(storage as never, "t2");
  await disk.persistClient({ timestamp: Date.now(), buster: "", clientState: asKept() });
  await disk.flush();
  queryClient.clear();
  hydrate(queryClient, (await disk.restoreClient())!.clientState);
  await resumeWrites();
  expect(mockPost).toHaveBeenCalledTimes(1);
  expect(takeUnsure().map((w) => w.path)).toEqual(["/casebook/c1/done"]);
});

it("a write waiting for its next try is never sent for the person who signs in next", async () => {
  jest.useFakeTimers();
  try {
    mockPost.mockRejectedValueOnce(new ApiFailure("network", "slow", 0, { timeout: true })).mockResolvedValue({ ok: true });
    void queueWrite({ method: "POST", path: "/doubts", body: { title: "Mine" } }).catch(() => undefined);
    await jest.advanceTimersByTimeAsync(10);
    expect(mockPost).toHaveBeenCalledTimes(1);
    jest.requireMock<{ out: Set<() => void> }>("@/auth").out.forEach((fn) => fn());
    await jest.advanceTimersByTimeAsync(120_000);
    expect(mockPost).toHaveBeenCalledTimes(1);
  } finally {
    jest.useRealTimers();
  }
});

it("a no to something from before the restart is said, a no to something of now is left to its page", async () => {
  const said = jest.fn();
  onRefusedLater(said);
  mockPost.mockRejectedValue(new ApiFailure("conflict", "This OPD was cancelled.", 409));
  await expect(queueWrite({ method: "POST", path: "/clinic/opd/day", body: {} })).rejects.toBeTruthy();
  expect(said).not.toHaveBeenCalled();
  const state = { isPaused: true, status: "pending", submittedAt: Date.now(), variables: { method: "POST", path: "/clinic/opd/day", body: {}, key: "w-from-before" }, failureCount: 0, failureReason: null, error: null, data: undefined, context: undefined };
  hydrate(queryClient, { mutations: [{ mutationKey: ["write"], state }], queries: [] } as never);
  await resumeWrites();
  expect(said).toHaveBeenCalledTimes(1);
  expect(said.mock.calls[0][0].path).toBe("/clinic/opd/day");
});
