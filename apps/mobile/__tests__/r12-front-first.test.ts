import { QueryObserver } from "@tanstack/react-query";

import { onAppState, refreshFrontFirst, frontKeys } from "@/api/lifecycle";
import { ahead } from "@/api/prefetch";
import { focusRefetch, queryClient } from "@/api/queries";

const flush = () => new Promise((r) => setTimeout(r, 0));
const calls: string[] = [];
const offs: (() => void)[] = [];

/** A screen showing `key`, with an answer loaded long ago (stale). */
function showing(key: unknown[], extra: Record<string, unknown> = {}) {
  queryClient.setQueryData(key, { v: 0 }, { updatedAt: 1 });
  const o = new QueryObserver(queryClient, {
    queryKey: key,
    queryFn: async () => {
      calls.push(key.join("/"));
      return { v: 1 };
    },
    refetchOnMount: false,
    ...extra,
  });
  offs.push(o.subscribe(() => undefined));
}

afterEach(() => {
  offs.splice(0).forEach((f) => f());
  calls.length = 0;
  queryClient.clear();
  ahead.clear();
  jest.restoreAllMocks();
});

describe("coming back to the front", () => {
  it("knows what the screen in front reads", () => {
    expect(frontKeys("/course/c1")).toEqual([["course", "c1"]]);
    expect(frontKeys("/home")).toEqual(expect.arrayContaining([["home"], ["clinic"], ["next", "my-today"], ["next", "my-opd-day"], ["next", "reflections"]]));
    expect(frontKeys("/lo/home")).toEqual([["home"]]);
    expect(frontKeys("/admin/home")).toEqual([["next", "today"]]);
    expect(frontKeys("/admin/messages")).toEqual([["next", "conversations", "list"]]);
    expect(frontKeys("/admin/students")).toEqual(expect.arrayContaining([["admin", "students3"]]));
  });

  it("refreshes the screen in front at once and queues the other open screens behind it", async () => {
    const add = jest.spyOn(ahead, "add");
    showing(["home"]);
    showing(["progress"]);
    showing(["course", "c1"]);
    const r = refreshFrontFirst("/course/c1");
    expect(r).toEqual({ front: 1, queued: 2 });
    // The front screen asked first, before anything from the queue.
    expect(calls[0]).toBe("course/c1");
    expect(add.mock.calls.map((c) => c[0])).toEqual(expect.arrayContaining([expect.stringContaining("home"), expect.stringContaining("progress")]));
    expect(add.mock.calls.every((c) => c[1] === 1)).toBe(true);
    await flush();
    expect(calls).toEqual(expect.arrayContaining(["home", "progress"]));
  });

  it("never refreshes a quiz that keeps its questions, a fresh answer, or a screen nobody shows", async () => {
    showing(["checkpoint", "m", 1], { refetchOnWindowFocus: false });
    queryClient.setQueryData(["unwatched"], { v: 0 }, { updatedAt: 1 });
    queryClient.setQueryData(["fresh"], { v: 0 });
    offs.push(new QueryObserver(queryClient, { queryKey: ["fresh"], queryFn: async () => ({ v: 1 }), staleTime: 60_000 }).subscribe(() => undefined));
    expect(refreshFrontFirst("/study/m/checkpoint/1")).toEqual({ front: 0, queued: 0 });
  });

  it("brings a 'Could not load' on screen back by itself", async () => {
    queryClient.getQueryCache().build(queryClient, { queryKey: ["home"] }).setState({ status: "error", error: new Error("x"), data: undefined, fetchStatus: "idle" });
    const o = new QueryObserver(queryClient, { queryKey: ["home"], queryFn: async () => (calls.push("home"), { v: 1 }), refetchOnMount: false, retry: false });
    offs.push(o.subscribe(() => undefined));
    refreshFrontFirst("/home");
    await flush();
    expect(calls).toEqual(["home"]);
  });

  it("does it when the app becomes active, and focus alone no longer refreshes every screen on a phone", async () => {
    expect(focusRefetch()).toBe(false);
    showing(["home"]);
    showing(["course", "c1"]);
    onAppState("background", false);
    calls.length = 0;
    onAppState("active", false);
    await flush();
    // Each asked once: from the front-first refresh, not again from focus.
    expect(calls.sort()).toEqual(["course/c1", "home"]);
  });
});
