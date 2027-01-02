/** What the new app asks the server for by itself, so it stays cheap for 200 phones (docs/PERFORMANCE.md). */
import { act, renderHook } from "@testing-library/react-native";
import { AppState } from "react-native";

let mockFocus: (() => void | (() => void)) | null = null;
jest.mock("expo-router", () => {
  const R = jest.requireActual("react");
  return { router: {}, useFocusEffect: (f: () => void | (() => void)) => R.useEffect(() => ((mockFocus = f), f()), [f]), useIsFocused: () => true };
});

import { meView } from "@/api/adapt";
import * as F from "@/api/mock/fixtures";
import { netStore } from "@/api/online";
import { queryClient } from "@/api/queries";
import { api, session } from "@/auth";
import { forgetLive, liveWorks, useLive } from "@/lib/live";
import { CLOSED_EVERY } from "@/next/api/settings";
import { nextTabReads } from "@/next/frame/ahead";
import { keepAll, medKeys } from "@/next/medicines/data";

const student = meView(F.student);
const admin = meView(F.admin);
const keys = (r: { queryKey: readonly unknown[] }[]) => r.map((x) => JSON.stringify(x.queryKey));

beforeEach(() => {
  jest.useFakeTimers();
  Object.defineProperty(AppState, "currentState", { value: "active", configurable: true });
  netStore.set({ offline: false });
  jest.spyOn(session, "hasTokens").mockReturnValue(true);
});
afterEach(() => {
  queryClient.clear();
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe("at the start", () => {
  it("Kavya's app never asks for the old Home and Activity, and starts with his Today", () => {
    const k = keys(nextTabReads(admin));
    expect(k[0]).toContain('"next","today"');
    expect(k.join()).not.toMatch(/home3|activity3|inbox3/);
    // The Students tab's own question, so the tab opens on it.
    expect(k[1]).toBe('["admin","students3","next"]');
    expect(k).toHaveLength(2);
  });
  it("a tab whose copy is fresh on the phone is left alone; an old or changed one is loaded", () => {
    const all = keys(nextTabReads(student));
    expect(all.length).toBeGreaterThan(10);
    queryClient.setQueryData(["progress"], {});
    queryClient.setQueryData(["study"], {}, { updatedAt: Date.now() - 7 * 60 * 60_000 });
    queryClient.setQueryData(["home"], {});
    const now = keys(nextTabReads(student));
    expect(now).not.toContain('["progress"]');
    expect(now).toEqual(expect.arrayContaining(['["study"]', '["home"]']));
    void queryClient.invalidateQueries({ queryKey: ["progress"] });
    expect(keys(nextTabReads(student))).toContain('["progress"]');
  });
});

describe("the medicines on the phone", () => {
  const ids = Array.from({ length: 67 }, (_, i) => `m${i}`);
  it("come fifteen at a time: 5 questions for 67", async () => {
    const get = jest.spyOn(api, "get").mockImplementation((async (path: string, o: { query: { ids: string } }) => ({ v: 1, pages: path.endsWith("/pages") ? o.query.ids.split(",").map((id) => ({ id })) : [] })) as never);
    const done = keepAll(ids);
    await jest.advanceTimersByTimeAsync(60_000);
    await done;
    expect(get).toHaveBeenCalledTimes(5);
    expect(ids.every((id) => queryClient.getQueryData(medKeys.one(id)))).toBe(true);
  });
  it("still come one by one from a server that does not know the new way", async () => {
    const get = jest.spyOn(api, "get").mockImplementation((async (path: string) => {
      if (path.endsWith("/pages")) throw new Error("404");
      return { id: path.split("/").pop() };
    }) as never);
    const done = keepAll(ids.slice(0, 3));
    await jest.advanceTimersByTimeAsync(10_000);
    await done;
    expect(get).toHaveBeenCalledTimes(4);
  });
});

describe("the small number", () => {
  it("fetches once for two parts of a page, a heavy one not again too soon, and nothing once the page is gone", async () => {
    let n = 1;
    const get = jest.spyOn(api, "get").mockImplementation((async () => ({ v: 1, ready: true, n: String(n), every: 10, closed: false })) as never);
    const again = jest.spyOn(queryClient, "invalidateQueries").mockResolvedValue(undefined);
    const two = await renderHook(() => {
      useLive([["x"]], null, { gapMs: 20_000 });
      useLive([["x"]], null, { gapMs: 20_000 });
    });
    const wait = (ms: number) => act(async () => void (await jest.advanceTimersByTimeAsync(ms)));
    await wait(500);
    expect(liveWorks()).toBe(true);
    expect(again).not.toHaveBeenCalled();
    n = 2;
    await wait(10_000);
    expect(again).toHaveBeenCalledTimes(1);
    n = 3;
    await wait(10_000);
    expect(again).toHaveBeenCalledTimes(1);
    await wait(10_000);
    expect(again).toHaveBeenCalledTimes(2);
    const asked = get.mock.calls.length;
    await two.unmount();
    await wait(60_000);
    expect(get.mock.calls.length).toBe(asked);
    expect(mockFocus).not.toBeNull();
  });
});

describe("closed for repairs", () => {
  const wait = (ms: number) => act(async () => void (await jest.advanceTimersByTimeAsync(ms)));
  const server = (o: { live: boolean; config: boolean }) => jest.spyOn(api, "get").mockImplementation((async (path: string) => (path === "/live" ? { v: 1, ready: true, n: "1", every: 10, closed: o.live } : { closed: o.config ? { message: "Back soon", backAt: null } : null })) as never);
  const asked = (get: jest.SpyInstance) => get.mock.calls.filter((c) => c[0] === "/config").length;

  it("asks for the settings at once when the number says it changed, until both say the same, and not otherwise", async () => {
    const say = { live: false, config: false };
    const get = server(say);
    const page = await renderHook(() => useLive([["x"]]));
    await wait(60_000);
    expect(asked(get)).toBe(0);
    // Closed: the first settings still come from a server that remembers "open" for some seconds.
    say.live = true;
    await wait(10_000);
    expect(asked(get)).toBe(1);
    say.config = true;
    await wait(10_000);
    expect(asked(get)).toBe(2);
    expect(queryClient.getQueryData(["config"])).toMatchObject({ closed: { message: "Back soon" } });
    await wait(60_000);
    expect(asked(get)).toBe(2);
    // Open again.
    Object.assign(say, { live: false, config: false });
    await wait(10_000);
    expect(asked(get)).toBe(3);
    await wait(60_000);
    expect(asked(get)).toBe(3);
    await page.unmount();
  });

  it("a second closing is learned at once, also when only the settings saw that it opened in between", async () => {
    forgetLive();
    const say = { live: true, config: true };
    const get = server(say);
    const first = await renderHook(() => useLive([["x"]]));
    await wait(1_000);
    expect(queryClient.getQueryData(["config"])).toMatchObject({ closed: { message: "Back soon" } });
    await first.unmount();
    // A lecture, without the number: the five minute question brings "open".
    queryClient.setQueryData(["config"], { closed: null });
    const before = asked(get);
    const second = await renderHook(() => useLive([["x"]]));
    await wait(1_000);
    expect(asked(get)).toBe(before + 1);
    expect(queryClient.getQueryData(["config"])).toMatchObject({ closed: { message: "Back soon" } });
    await second.unmount();
  });

  it("does not go on asking for an admin, whose number says open while it is closed for students", async () => {
    forgetLive();
    const get = server({ live: false, config: true });
    queryClient.setQueryData(["config"], { closed: { message: "Back soon", backAt: null } });
    const page = await renderHook(() => useLive([["x"]]));
    await wait(10 * 60_000);
    expect(asked(get)).toBe(6);
    await page.unmount();
  });

  it("a page without the number asks for the settings every five minutes: 2 in ten minutes, not 20", () => {
    expect((10 * 60_000) / CLOSED_EVERY).toBe(2);
  });
});
