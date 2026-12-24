import "server-only";
import { after } from "next/server";

/**
 * Shared copies are refreshed behind a page. Next only waits for refreshes
 * that began before the first part of the page was sent; one that began later
 * was left half done when the server went to sleep, and its reads "timed out"
 * when the next page woke it up. `tracked` marks such work and `keepAlive`
 * asks the server to stay awake until it is done. Nobody waits for it.
 */
const running = new Set<Promise<unknown>>();

export function tracked<T>(work: Promise<T>): Promise<T> {
  running.add(work);
  const done = () => void running.delete(work);
  work.then(done, done);
  return work;
}

/** A moment for Next to store the finished copy (it does so just after the read ends). */
const STORE_MS = 250;

export function keepAlive(): void {
  try {
    after(async () => {
      if (!running.size) return;
      await Promise.allSettled([...running]);
      await new Promise((r) => setTimeout(r, STORE_MS));
    });
  } catch {
    // Not inside a request (tests, scripts, jobs): nothing to keep awake.
  }
}
