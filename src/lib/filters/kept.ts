"use client";

import * as React from "react";

/**
 * One filter choice kept for this browser tab, so opening an item and coming
 * back finds the list as it was. Use it where the page has no address of its
 * own for the filter; admin lists keep theirs in the address.
 */
const memory = new Map<string, string>();
const listeners = new Set<() => void>();
const PREFIX = "vibha:filter:";

function read(key: string): string | null {
  try {
    return window.sessionStorage.getItem(PREFIX + key);
  } catch {
    return memory.get(key) ?? null;
  }
}

function write(key: string, value: string): void {
  try {
    window.sessionStorage.setItem(PREFIX + key, value);
  } catch {
    // Storage is off: keep it for as long as the page lives.
    memory.set(key, value);
  }
  for (const l of listeners) l();
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** Like useState for one choice. `allowed` guards against a kept value that no longer exists. */
export function useKeptFilter<T extends string>(key: string, initial: T, allowed?: readonly T[]): [T, (next: T) => void] {
  const kept = React.useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );
  const value = kept !== null && (!allowed || allowed.includes(kept as T)) ? (kept as T) : initial;
  const set = React.useCallback((next: T) => write(key, next), [key]);
  return [value, set];
}
