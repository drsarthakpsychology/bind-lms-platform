import { onlineManager } from "@tanstack/react-query";

import { createClient, makeFetchTransport, type RawRequest, type RawResponse } from "@/api/client";
import type { AuthTokens } from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { configureOnline, isSlow, netStore, noteUnreached, probeDelay, RECOVER_AFTER_MS, RECOVER_GAP_MS, recheckNow, resetOnline, setForeground, SLOW_CHECKS, STALE_CHECK_MS, tryNow, watchTransport } from "@/api/online";

const flush = () => new Promise((r) => setTimeout(r, 0));
const unreached = () => new ApiFailure("network", "No internet.");

afterEach(() => resetOnline());

describe("online state", () => {
  it("one failed call is not offline when the server still answers the check", async () => {
    const probe = jest.fn(async () => ({}));
    configureOnline({ probe, onBack: () => undefined });
    noteUnreached();
    await flush();
    expect(probe).toHaveBeenCalledTimes(1);
    expect(netStore.get().offline).toBe(false);
  });

  it("offline only when the check cannot reach the server either", async () => {
    configureOnline({ probe: async () => Promise.reject(unreached()), onBack: () => undefined });
    noteUnreached();
    await flush();
    expect(netStore.get().offline).toBe(true);
    // React Query follows: its retries and queued writes wait.
    expect(onlineManager.isOnline()).toBe(false);
  });

  it("a server error from the check is still online (the phone reached us)", async () => {
    configureOnline({ probe: async () => Promise.reject(new ApiFailure("server_error", "x", 500)), onBack: () => undefined });
    noteUnreached();
    await flush();
    expect(netStore.get().offline).toBe(false);
  });

  it("any answer through the transport ends offline and runs the back-online step", async () => {
    const onBack = jest.fn();
    configureOnline({ probe: async () => Promise.reject(unreached()), onBack });
    noteUnreached();
    await flush();
    expect(netStore.get().offline).toBe(true);
    const t = watchTransport(async () => ({ status: 200, json: { ok: true, data: 1 } }));
    await t({ method: "GET", path: "/home", headers: {} });
    expect(netStore.get().offline).toBe(false);
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(onlineManager.isOnline()).toBe(true);
  });

  it("a timeout marks the connection slow for a while", async () => {
    configureOnline({ probe: async () => ({}), onBack: () => undefined });
    const t = watchTransport(async () => Promise.reject(new ApiFailure("network", "slow", 0, { timeout: true })));
    await expect(t({ method: "GET", path: "/x", headers: {} })).rejects.toBeTruthy();
    await flush();
    expect(isSlow()).toBe(true);
    expect(netStore.get().offline).toBe(false);
  });

  it("Try now checks at once, without waiting for the next timed check, and asks again", async () => {
    let up = false;
    const probe = jest.fn(async () => (up ? {} : Promise.reject(unreached())));
    configureOnline({ probe, onBack: () => undefined });
    noteUnreached();
    await flush();
    expect(onlineManager.isOnline()).toBe(false);
    up = true;
    const refetch = jest.fn();
    tryNow(refetch);
    expect(probe).toHaveBeenCalledTimes(2);
    expect(refetch).toHaveBeenCalledTimes(1);
    await flush();
    expect(netStore.get().offline).toBe(false);
    expect(onlineManager.isOnline()).toBe(true);
  });

  it("checks less often the longer the phone stays offline", () => {
    expect([probeDelay(0), probeDelay(1), probeDelay(2), probeDelay(3), probeDelay(4), probeDelay(5), probeDelay(9)]).toEqual([2_000, 4_000, 8_000, 15_000, 30_000, 60_000, 60_000]);
  });
});

describe("a slow connection is not a missing one (round 17)", () => {
  const slow = () => new ApiFailure("network", "slow", 0, { timeout: true });

  it("one check that ran out of time does not mark the phone offline; a second in a row does", async () => {
    const fail: (() => void)[] = [];
    const probe = jest.fn(() => new Promise((_r, reject) => fail.push(() => reject(slow()))));
    configureOnline({ probe, onBack: () => undefined });
    noteUnreached();
    fail[0]!();
    await flush();
    // One slow check: not offline, and a second check is already out.
    expect(netStore.get().offline).toBe(false);
    expect(netStore.get().slow).toBe(true);
    expect(probe).toHaveBeenCalledTimes(2);
    fail[1]!();
    await flush();
    expect(probe).toHaveBeenCalledTimes(SLOW_CHECKS);
    expect(netStore.get().offline).toBe(true);
  });

  it("queued saves and retries do not wait because of slow checks alone", async () => {
    configureOnline({ probe: async () => Promise.reject(slow()), onBack: () => undefined });
    noteUnreached();
    await flush();
    await flush();
    expect(netStore.get().offline).toBe(true);
    expect(netStore.get().hard).toBe(false);
    expect(onlineManager.isOnline()).toBe(true);
  });

  it("a slow check followed by one that answers is simply online", async () => {
    let n = 0;
    configureOnline({ probe: async () => (++n === 1 ? Promise.reject(slow()) : {}), onBack: () => undefined });
    noteUnreached();
    await flush();
    await flush();
    expect(netStore.get().offline).toBe(false);
  });

  it("no connection at all still makes saves wait, also after slow checks", async () => {
    let n = 0;
    configureOnline({ probe: async () => Promise.reject(++n <= SLOW_CHECKS ? slow() : unreached()), onBack: () => undefined });
    noteUnreached();
    await flush();
    await flush();
    expect(onlineManager.isOnline()).toBe(true);
    await recheckNow();
    expect(netStore.get().hard).toBe(true);
    expect(onlineManager.isOnline()).toBe(false);
  });
});

describe("coming back online quickly (round 17)", () => {
  it("coming to the front starts a new check and does not wait for one left hanging", async () => {
    const real = Date.now;
    let now = real();
    Date.now = () => now;
    try {
      let n = 0;
      // The first check fails (offline). The second hangs for ever (the phone slept on a dead connection). The third answers.
      const probe = jest.fn(() => {
        n += 1;
        if (n === 1) return Promise.reject(unreached());
        if (n === 2) return new Promise(() => undefined);
        return Promise.resolve({});
      });
      configureOnline({ probe, onBack: () => undefined });
      noteUnreached();
      await flush();
      expect(netStore.get().offline).toBe(true);
      setForeground(false);
      setForeground(true); // starts check 2, which hangs
      expect(probe).toHaveBeenCalledTimes(2);
      now += STALE_CHECK_MS + 1;
      setForeground(false);
      setForeground(true); // must not wait for check 2
      await flush();
      expect(probe).toHaveBeenCalledTimes(3);
      expect(netStore.get().offline).toBe(false);
    } finally {
      Date.now = real;
    }
  });

  it("coming to the front starts the quick steps again", async () => {
    jest.useFakeTimers();
    try {
      const probe = jest.fn(() => Promise.reject(unreached()));
      configureOnline({ probe, onBack: () => undefined });
      noteUnreached();
      await jest.advanceTimersByTimeAsync(0);
      expect(netStore.get().offline).toBe(true);
      // Long offline: the checks have slowed to one a minute.
      await jest.advanceTimersByTimeAsync(2_000 + 4_000 + 8_000 + 15_000 + 30_000 + 60_000);
      const before = probe.mock.calls.length;
      setForeground(false);
      setForeground(true);
      await jest.advanceTimersByTimeAsync(0);
      expect(probe.mock.calls.length).toBe(before + 1);
      // The next one comes after 2 s, not after a minute.
      await jest.advanceTimersByTimeAsync(2_000);
      expect(probe.mock.calls.length).toBe(before + 2);
    } finally {
      jest.useRealTimers();
    }
  });

  it("an old check that fails late cannot put the phone back offline", async () => {
    const real = Date.now;
    let now = real();
    Date.now = () => now;
    try {
      let failOld: (e: unknown) => void = () => undefined;
      let n = 0;
      const probe = jest.fn(() => {
        n += 1;
        if (n === 1) return Promise.reject(unreached());
        if (n === 2) return new Promise((_r, reject) => (failOld = reject));
        return Promise.resolve({});
      });
      configureOnline({ probe, onBack: () => undefined });
      noteUnreached();
      await flush();
      void recheckNow(); // check 2, hangs
      now += STALE_CHECK_MS + 1;
      await recheckNow(); // check 3 answers
      expect(netStore.get().offline).toBe(false);
      failOld(unreached());
      await flush();
      expect(netStore.get().offline).toBe(false);
    } finally {
      Date.now = real;
    }
  });

  it("a call that gets through after a lone failure loads the failed screens again, but not over and over", async () => {
    const real = Date.now;
    let now = real();
    Date.now = () => now;
    try {
      const onBack = jest.fn();
      configureOnline({ probe: async () => ({}), onBack });
      const ok = watchTransport(async () => ({ status: 200, json: { ok: true, data: 1 } }));
      const bad = watchTransport(async () => Promise.reject(unreached()));
      const get = (t: typeof ok) => t({ method: "GET", path: "/home", headers: {} });
      await get(ok);
      expect(onBack).not.toHaveBeenCalled(); // nothing failed: nothing to load again
      await expect(get(bad)).rejects.toBeTruthy();
      await flush();
      expect(netStore.get().offline).toBe(false); // the check answered: not offline
      await get(ok);
      expect(onBack).not.toHaveBeenCalled(); // the failed read is still trying by itself
      now += RECOVER_AFTER_MS + 1;
      await get(ok);
      expect(onBack).toHaveBeenCalledTimes(1);
      // A route that keeps failing does not make the app reload in a loop.
      await expect(get(bad)).rejects.toBeTruthy();
      now += RECOVER_AFTER_MS + 1;
      await get(ok);
      expect(onBack).toHaveBeenCalledTimes(1);
      now += RECOVER_GAP_MS;
      await expect(get(bad)).rejects.toBeTruthy();
      now += RECOVER_AFTER_MS + 1;
      await get(ok);
      expect(onBack).toHaveBeenCalledTimes(2);
    } finally {
      Date.now = real;
    }
  });
});

describe("fetch transport", () => {
  it("says a stalled call ran out of time (not 'no internet')", async () => {
    const f = ((_u: string, init: { signal: AbortSignal }) =>
      new Promise((_r, reject) => {
        init.signal.addEventListener("abort", () => reject(new Error("aborted")));
      })) as unknown as typeof fetch;
    const t = makeFetchTransport(f, 10, 10);
    await expect(t({ method: "GET", path: "/x", headers: {} })).rejects.toMatchObject({ code: "network", details: { timeout: true } });
  });

  it("gives a slow body its own time once the server has answered", async () => {
    const f = (async () => ({ status: 200, headers: { get: () => null }, json: () => new Promise((r) => setTimeout(() => r({ ok: true, data: 7 }), 30)) })) as unknown as typeof fetch;
    // 20ms for the server to start, 200ms for the body: a 30ms body arrives.
    const t = makeFetchTransport(f, 20, 200);
    await expect(t({ method: "GET", path: "/x", headers: {} })).resolves.toMatchObject({ status: 200, json: { ok: true, data: 7 } });
  });
});

describe("token renewal and the phone's clock", () => {
  const HOUR = 3600_000;

  it("a phone clock set hours ahead does not renew the sign-in before every call", async () => {
    const real = Date.now;
    const serverTime = real();
    // The phone thinks it is three hours later than it is.
    Date.now = () => real() + 3 * HOUR;
    try {
      const tokens: AuthTokens = { accessToken: "A", refreshToken: "R", expiresIn: 3600, expiresAt: new Date(serverTime + HOUR).toISOString() };
      const calls: string[] = [];
      const transport = async (r: RawRequest): Promise<RawResponse> => {
        calls.push(r.path);
        if (r.path === "/auth/refresh") return { status: 200, json: { ok: true, data: { tokens } }, date: new Date(serverTime).toUTCString() };
        return { status: 200, json: { ok: true, data: 1 }, date: new Date(serverTime).toUTCString() };
      };
      const api = createClient({ transport, tokens: { get: () => tokens, set: () => undefined, deviceId: () => "d".repeat(16) } });
      // The first call learns the server's time (one renewal, as before, since the gap is not known yet).
      await api.get("/config", { auth: false });
      await api.get("/home");
      await api.get("/courses");
      expect(calls.filter((c) => c === "/auth/refresh")).toHaveLength(0);
    } finally {
      Date.now = real;
    }
  });

  it("when the early renewal cannot get through, a token that is still good is used", async () => {
    const tokens: AuthTokens = { accessToken: "A", refreshToken: "R", expiresIn: 3600, expiresAt: new Date(Date.now() + 10_000).toISOString() };
    const transport = async (r: RawRequest): Promise<RawResponse> => {
      if (r.path === "/auth/refresh") throw new ApiFailure("network", "No internet.");
      return { status: 200, json: { ok: true, data: r.headers.Authorization } };
    };
    const api = createClient({ transport, tokens: { get: () => tokens, set: () => undefined, deviceId: () => "d".repeat(16) } });
    await expect(api.get("/home")).resolves.toBe("Bearer A");
  });
});
