"use client";

import * as React from "react";

/**
 * Half-finished forms kept in this browser only, so closing the page by
 * mistake loses nothing. Never sent anywhere. Cleared when the form is sent,
 * and forgotten after a week, or sooner when the form asks (each draft says how
 * long it may stay, and every read clears all that are past it). Every call is
 * safe when storage is blocked.
 */
const PREFIX = "vibha-draft:";
const KEEP_MS = 7 * 24 * 60 * 60 * 1000;

/** The stored draft while it may still stay, else null. */
function alive(raw: string | null, now: number): { value: object } | null {
  try {
    const d = JSON.parse(raw ?? "null") as { until?: unknown; value?: unknown } | null;
    return d && typeof d.until === "number" && now < d.until && d.value && typeof d.value === "object" ? { value: d.value } : null;
  } catch {
    return null;
  }
}

export function readDraft<T>(key: string, now = Date.now()): T | null {
  try {
    const store = window.localStorage;
    for (const k of Array.from({ length: store.length }, (_, i) => store.key(i))) if (k?.startsWith(PREFIX) && !alive(store.getItem(k), now)) store.removeItem(k);
    return (alive(store.getItem(PREFIX + key), now)?.value as T | undefined) ?? null;
  } catch {
    return null;
  }
}

export function writeDraft(key: string, value: object, keepMs = KEEP_MS, now = Date.now()): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify({ until: now + keepMs, value }));
  } catch {
    /* private window or full storage: the form still works */
  }
}

export function clearDraft(key: string): void {
  try {
    window.localStorage.removeItem(PREFIX + key);
  } catch {
    /* nothing kept */
  }
}

const never = () => () => undefined;

/** The draft as it was when the page opened (null on the server and on the first paint, so the page never mismatches). */
export function useFirstDraft<T>(key: string | null): T | null {
  const [first] = React.useState(() => {
    let value: T | null | undefined;
    return () => (value === undefined ? (value = key ? readDraft<T>(key) : null) : value);
  });
  return React.useSyncExternalStore(never, first, () => null);
}
