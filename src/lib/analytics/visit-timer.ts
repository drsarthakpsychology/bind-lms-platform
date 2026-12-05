/**
 * Time-on-page bookkeeping for the visit tracker, kept apart from React so the
 * timing can be tested. It never sends on a page change: finished pages wait in
 * a small queue and go out together every few minutes, when the tab is hidden
 * or closed. Total time stays the same; there are just far fewer requests.
 */

// Under the 5-minute "Active now" window in src/lib/people/presence.ts.
export const FLUSH_EVERY_MS = 4 * 60 * 1000;
export const MAX_SLICE_SECONDS = 1800;
const MAX_QUEUED = 8;

export type VisitSlice = { path: string; enteredAt: string; seconds: number };

export function createVisitTimer(opts: { now: () => number; send: (slice: VisitSlice) => void; visible: boolean; path: string }) {
  let path = opts.path;
  let start = opts.visible ? opts.now() : 0;
  const queue: VisitSlice[] = [];

  const close = () => {
    if (!start) return;
    const seconds = Math.round((opts.now() - start) / 1000);
    if (seconds >= 2) queue.push({ path, enteredAt: new Date(start).toISOString(), seconds: Math.min(seconds, MAX_SLICE_SECONDS) });
    start = 0;
  };
  const flush = () => {
    while (queue.length) opts.send(queue.shift()!);
  };

  return {
    /** The student moved to another page: remember the old one, send nothing yet. */
    setPath(next: string) {
      if (next === path) return;
      const wasRunning = start !== 0;
      close();
      path = next;
      if (wasRunning) start = opts.now();
      // A long browse never piles up past the server's per-minute limit.
      if (queue.length >= MAX_QUEUED) flush();
    },
    /** Every FLUSH_EVERY_MS while the tab is open. */
    tick() {
      const wasRunning = start !== 0;
      close();
      flush();
      if (wasRunning) start = opts.now();
    },
    hidden() {
      close();
      flush();
    },
    visible() {
      if (!start) start = opts.now();
    },
    /** Leaving for good (unmount, pagehide). */
    stop() {
      close();
      flush();
    },
    pending: () => queue.length,
  };
}
