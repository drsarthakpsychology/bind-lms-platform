import { onlineManager } from "@tanstack/react-query";

import { createStore } from "@/lib/store";
import type { Transport } from "./client";
import { ApiFailure } from "./errors";

/**
 * Whether the phone can reach the server right now. There is no network
 * library in the app, so this follows the calls themselves (every call goes
 * through `watchTransport`): any answer from the server means online.
 *
 * One failed call is not "offline". A call can fail on its own (a slow route,
 * a dropped packet, a lift between floors), and calling that "offline" greyed
 * out buttons and showed the offline line while the internet was fine. So a
 * failed call starts one light check of the server, and only when that check
 * cannot reach it either does the phone count as offline. While offline the
 * check runs again after 2 s (most drops are a few seconds long), then 4 s,
 * 8 s, 15 s, 30 s, and then every minute (never while the app is in the
 * background), so the line goes away by itself. A press on a greyed "needs
 * internet" button checks at once (`recheckNow`), so a button is never left
 * dead while the connection is fine.
 *
 * Coming back fast (there is no network library to tell us, so three things
 * stand in for it):
 *  - any call that gets an answer ends offline at once (`noteReached`);
 *  - the app coming to the front checks at once with a NEW check (one left
 *    hanging from before the phone slept is not waited for), and the quick
 *    2 s, 4 s, 8 s steps start again;
 *  - the check has its own short time limit (PROBE_TIMEOUT_MS), so a dead
 *    connection is not waited on for the full call limit. A check that only
 *    ran out of time is a slow connection, not a missing one: it takes
 *    SLOW_CHECKS of those in a row (about a quarter of a minute) before the
 *    phone counts as offline, and even then queued saves and retries keep
 *    going (`hard` stays false): only a check that finds no connection at
 *    all makes them wait;
 *  - a call that fails on its own while the server still answers leaves a
 *    screen on "Try again": the next call that gets through loads those
 *    screens again (at most once every RECOVER_GAP_MS).
 *
 * `slow` is set for two minutes after a call ran out of time: the
 * prefetcher then loads only what the student asked for.
 *
 * React Query is told too (onlineManager), so while offline its retries wait
 * instead of failing, queued writes wait, and everything carries on when the
 * internet is back.
 */
export const netStore = createStore({ offline: false, slow: false, /** Offline for sure: a check found no connection at all (not only a slow one). */ hard: false });

export const useOffline = (): boolean => netStore.use((s) => s.offline);

/** Asked for without internet and never loaded before (React Query "paused"): it is neither loading nor failed, so the screen says it opens when the internet is back. */
export const waitsForInternet = (q: { data: unknown; isError: boolean; fetchStatus: string }): boolean => q.data === undefined && !q.isError && q.fetchStatus === "paused";

let probe: (() => Promise<unknown>) | null = null;
let onBack: (() => void) | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let checking: Promise<void> | null = null;
let misses = 0;
let paused = false;
let slowUntil = 0;
const SLOW_MS = 2 * 60_000;
const PROBE_MS = [2_000, 4_000, 8_000, 15_000, 30_000, 60_000];
/** The check's own time limit: a dead connection is called dead after this, not after the full call limit. */
export const PROBE_TIMEOUT_MS = 8_000;
/** A check older than this is not waited for when the app comes to the front or a button asks: a new one starts. */
export const STALE_CHECK_MS = 1_000;
/** Screens that failed on their own are loaded again at most this often when calls get through again. */
export const RECOVER_GAP_MS = 30_000;
/** A failed read tries again by itself for a few seconds first; only after that is its screen on "Try again". */
export const RECOVER_AFTER_MS = 4_000;
/** Checks in a row that must run out of time before a slow connection is called offline. */
export const SLOW_CHECKS = 2;
let slowFails = 0;
let checkAt = 0;
let checkTurn = 0;
let missedAt = 0;
let recoveredAt = 0;

/** How long until the next check while offline (grows so a phone left offline does not keep waking up). */
export function probeDelay(n: number): number {
  return PROBE_MS[Math.min(n, PROBE_MS.length - 1)]!;
}

function clearTimer(): void {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
}

function schedule(): void {
  if (timer || !probe || paused) return;
  timer = setTimeout(() => {
    timer = null;
    if (!netStore.get().offline) return;
    misses += 1;
    void check();
  }, probeDelay(misses));
}

/**
 * Ask the server once. Reaching it (any answer) means online; only "could not reach" means offline.
 * `fresh`: do not wait for a check that has been out for a while (it may be hanging on a
 * connection that was dead when it started); start a new one. Only the newest check may say
 * "offline"; any check that gets an answer says "online".
 */
function check(fresh = false): Promise<void> {
  if (!probe) return Promise.resolve();
  const now = Date.now();
  if (checking && !(fresh && now - checkAt >= STALE_CHECK_MS)) return checking;
  const turn = ++checkTurn;
  checkAt = now;
  let again = false;
  const run = probe()
    .then(() => markOnline())
    .catch((e: unknown) => {
      if (!(e instanceof ApiFailure && e.code === "network")) return markOnline();
      if (turn !== checkTurn) return;
      // No connection at all: offline for sure.
      if (e.details.timeout !== true) {
        slowFails = 0;
        return markOffline(true);
      }
      // Only too slow. One slow check proves nothing: ask once more before calling it offline,
      // and even then the saves keep trying.
      slowFails += 1;
      slowUntil = Date.now() + SLOW_MS;
      if (!netStore.get().slow) netStore.set({ slow: true });
      if (slowFails >= SLOW_CHECKS || netStore.get().offline) markOffline(false);
      else again = true;
    })
    .finally(() => {
      if (checking === run) checking = null;
      if (again && turn === checkTurn) void check();
    });
  checking = run;
  return run;
}

/**
 * Check now, without waiting for the next timed check (a press on a greyed button).
 * Resolves true when the server can be reached.
 */
export async function recheckNow(): Promise<boolean> {
  if (!netStore.get().offline) return true;
  if (!probe) return false;
  clearTimer();
  await check(true);
  if (netStore.get().offline) schedule();
  return !netStore.get().offline;
}

/** "Try now" on the offline line: check the connection at once (a waiting read goes on only when the phone counts as online again), and ask again. */
export function tryNow(refetch: () => unknown): void {
  void recheckNow();
  void refetch();
}

/**
 * Offline (the check failed too). `hard`: no connection at all, so saves and retries wait;
 * false when the checks only ran out of time. Tests and the web build call this directly.
 */
export function markOffline(hard = true): void {
  const now = netStore.get();
  if (!now.offline) {
    netStore.set({ offline: true, hard });
    misses = 0;
  } else if (hard && !now.hard) netStore.set({ hard: true });
  schedule();
}

export function markOnline(): void {
  slowFails = 0;
  if (!netStore.get().offline) return;
  netStore.set({ offline: false, hard: false });
  misses = 0;
  clearTimer();
  onBack?.();
}

/** A call reached the server (any status). */
export function noteReached(): void {
  const now = Date.now();
  if (netStore.get().offline) {
    missedAt = 0;
    recoveredAt = now;
    markOnline();
    return;
  }
  // A call failed on its own a while ago and this one got through: load again what could not load.
  // (Sooner than RECOVER_AFTER_MS the failed read is still trying by itself; a later call does it.)
  if (!missedAt || (now - missedAt < RECOVER_AFTER_MS && now >= missedAt)) return;
  missedAt = 0;
  if (now - recoveredAt < RECOVER_GAP_MS && now >= recoveredAt) return;
  recoveredAt = now;
  onBack?.();
}

/** A call could not reach the server. Not offline yet: check first. */
export function noteUnreached(timedOut = false): void {
  missedAt = Date.now();
  if (timedOut) {
    slowUntil = Date.now() + SLOW_MS;
    if (!netStore.get().slow) netStore.set({ slow: true });
  }
  if (netStore.get().offline) {
    schedule();
    return;
  }
  // Nothing to check with (tests that never wired one): trust the call.
  if (!probe) {
    markOffline();
    return;
  }
  void check();
}

/** True while the connection has recently been too slow: load only what is asked for. */
export function isSlow(): boolean {
  const s = netStore.get();
  if (s.slow && Date.now() > slowUntil) netStore.set({ slow: false });
  return netStore.get().slow;
}

/** The app went to the background (stop checking) or came back (check at once if offline). */
export function setForeground(active: boolean): void {
  paused = !active;
  if (!active) {
    clearTimer();
    return;
  }
  if (!netStore.get().offline) return;
  // Back in front: check now with a new check, and start the quick steps again
  // (the phone may have been away for an hour, with the next check a minute off).
  misses = 0;
  clearTimer();
  void check(true).then(() => {
    if (netStore.get().offline) schedule();
  });
}

/** Every call goes through this, so the online state follows real answers, not only screen reads. */
export function watchTransport(t: Transport): Transport {
  return async (req) => {
    try {
      const res = await t(req);
      noteReached();
      return res;
    } catch (e) {
      if (e instanceof ApiFailure && e.code === "network") noteUnreached(e.details.timeout === true);
      throw e;
    }
  };
}

/** Wired once from queries.ts: how to check the server, and what to do when it answers again. */
export function configureOnline(opts: { probe: () => Promise<unknown>; onBack: () => void }): void {
  probe = opts.probe;
  onBack = opts.onBack;
}

/** Tests: back to a clean start. */
export function resetOnline(): void {
  clearTimer();
  checking = null;
  checkAt = 0;
  checkTurn += 1;
  missedAt = 0;
  recoveredAt = 0;
  misses = 0;
  paused = false;
  slowUntil = 0;
  slowFails = 0;
  netStore.set({ offline: false, slow: false, hard: false });
}

// React Query follows this store: retries and queued writes wait while there is no connection
// at all, and carry on after. A connection that is only slow never makes them wait.
const reachable = () => !(netStore.get().offline && netStore.get().hard);
onlineManager.setEventListener((setOnline) => {
  setOnline(reachable());
  return netStore.subscribe(() => setOnline(reachable()));
});

// The web build: the browser knows when the connection drops.
const w = (globalThis as { window?: { addEventListener?: (t: string, f: () => void) => void; navigator?: { onLine?: boolean } } }).window;
if (w && typeof w.addEventListener === "function") {
  w.addEventListener("offline", () => markOffline());
  w.addEventListener("online", () => markOnline());
}
