"use client";

import * as React from "react";

/**
 * Half-finished forms kept in this browser only, so closing the page by
 * mistake loses nothing. Never sent anywhere. Cleared when the form is sent,
 * and forgotten after a week. Every call is safe when storage is blocked.
 */
const PREFIX = "vibha-draft:";
const KEEP_MS = 7 * 24 * 60 * 60 * 1000;

export function readDraft<T>(key: string, now = Date.now()): T | null {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const d = JSON.parse(raw) as { at?: unknown; value?: unknown } | null;
    if (!d || typeof d.at !== "number" || now - d.at > KEEP_MS || !d.value || typeof d.value !== "object") {
      window.localStorage.removeItem(PREFIX + key);
      return null;
    }
    return d.value as T;
  } catch {
    return null;
  }
}

export function writeDraft(key: string, value: object, now = Date.now()): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify({ at: now, value }));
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
  const [box] = React.useState<{ value?: T | null }>(() => ({}));
  return React.useSyncExternalStore(
    never,
    () => {
      if (box.value === undefined) box.value = key ? readDraft<T>(key) : null;
      return box.value;
    },
    () => null,
  );
}
