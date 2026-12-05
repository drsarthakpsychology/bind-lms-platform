import * as React from "react";

/**
 * A clock reading that lives outside React state. The screen's timer writes
 * the time here; only the small parts that draw the time (the clock pill, the
 * time bar) read it, so a tick redraws them and not the question and options.
 */
export type Ticker = { get: () => number; set: (t: number) => void; subscribe: (fn: () => void) => () => void };

export function makeTicker(start = 0): Ticker {
  let now = start;
  const subs = new Set<() => void>();
  return {
    get: () => now,
    set: (t) => {
      if (t === now) return;
      now = t;
      subs.forEach((fn) => fn());
    },
    subscribe: (fn) => {
      subs.add(fn);
      return () => {
        subs.delete(fn);
      };
    },
  };
}

/** One ticker for the life of the screen. */
export function useTicker(start = 0): Ticker {
  return React.useState(() => makeTicker(start))[0];
}

/**
 * Reads the ticker through `pick`. The part re-renders only when what `pick`
 * returns changes, so pick the coarsest value the part draws (whole seconds,
 * a yes or no). `pick` must return a string, number or boolean.
 */
export function useTick<T extends string | number | boolean>(t: Ticker, pick: (now: number) => T): T {
  const read = () => pick(t.get());
  return React.useSyncExternalStore(t.subscribe, read, read);
}
