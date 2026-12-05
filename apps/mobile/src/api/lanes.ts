/**
 * The queue for loading ahead. Guesses (the tabs when an account opens, the
 * next step after an answer) go out a few at a time, most useful first, so
 * they never fill the phone's connections to the server: what the student
 * taps does not go through here and always goes out at once.
 *
 * A job waits here before its request starts, so its time limit (which starts
 * when the request is sent, src/api/client.ts) never counts the wait.
 */

/** Lower goes first. */
export const LANE = {
  /** The obvious next step after an answer (Continue, the next section): most likely the next tap. */
  next: 0,
  /** The first reads of the tabs when the account opens. */
  tabs: 1,
  /** Big and rarely the first thing opened (the medicine library): last. */
  heavy: 2,
} as const;
export type Lane = (typeof LANE)[keyof typeof LANE];

/** How many loads ahead run at once. */
export const AHEAD_AT_ONCE = 3;

type Job = { id: string; lane: Lane; seq: number; run: () => Promise<unknown> };

export function createLaneQueue(limit = AHEAD_AT_ONCE) {
  let waiting: Job[] = [];
  let running = 0;
  let seq = 0;

  const next = (): Job | undefined => {
    let best = -1;
    for (let i = 0; i < waiting.length; i += 1) {
      const j = waiting[i]!;
      const b = best >= 0 ? waiting[best]! : null;
      if (!b || j.lane < b.lane || (j.lane === b.lane && j.seq < b.seq)) best = i;
    }
    return best >= 0 ? waiting.splice(best, 1)[0] : undefined;
  };

  const pump = (): void => {
    while (running < limit) {
      const job = next();
      if (!job) return;
      running += 1;
      let p: Promise<unknown>;
      try {
        p = Promise.resolve(job.run());
      } catch {
        p = Promise.resolve();
      }
      void p
        .catch(() => undefined)
        .finally(() => {
          running -= 1;
          pump();
        });
    }
  };

  return {
    /** Queue a load. The same id waiting already keeps one place (the better lane of the two). */
    add(id: string, lane: Lane, run: () => Promise<unknown>): void {
      const have = waiting.find((j) => j.id === id);
      if (have) {
        if (lane < have.lane) have.lane = lane;
        return;
      }
      waiting.push({ id, lane, seq: seq++, run });
      pump();
    },
    /** Take a waiting load out (it is being loaded another way, a tap). */
    drop(id: string): void {
      waiting = waiting.filter((j) => j.id !== id);
    },
    /** Forget everything waiting (sign-out, offline). Loads already on their way finish. */
    clear(): void {
      waiting = [];
    },
    waiting: () => waiting.length,
    running: () => running,
  };
}

export type LaneQueue = ReturnType<typeof createLaneQueue>;
