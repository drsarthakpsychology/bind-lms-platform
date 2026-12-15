import * as React from "react";

import { prefs, type KeyValue } from "./storage";

/**
 * Typed work kept on the phone until it is sent: a doubt being asked, a task
 * answer being written. Back, a crash or the phone closing the app no longer
 * loses it; it comes back the next time the screen opens and is cleared once
 * it is sent. Cleared too when the account signs out (DRAFT_PREFIX is one of
 * the per-account prefixes in sign-out-clean.ts), so the next person on a
 * shared phone never sees it.
 */
export const DRAFT_PREFIX = "vibha.draft:";

let store: KeyValue = prefs;
/** Tests only: a different store. */
export function setDraftStoreForTest(s: KeyValue) {
  store = s;
}

const keyOf = (name: string) => `${DRAFT_PREFIX}${name}`;

export async function loadDraft<T extends Record<string, unknown>>(name: string): Promise<Partial<T> | null> {
  try {
    const raw = await store.get(keyOf(name));
    if (!raw) return null;
    const v: unknown = JSON.parse(raw);
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Partial<T>) : null;
  } catch {
    return null;
  }
}

export async function saveDraft(name: string, value: Record<string, unknown>): Promise<void> {
  // Nothing typed: nothing kept.
  const empty = Object.values(value).every((v) => v === undefined || v === null || v === "" || v === false);
  try {
    if (empty) await store.remove(keyOf(name));
    else await store.set(keyOf(name), JSON.stringify(value));
  } catch {
    // A full or broken store never stops typing.
  }
}

export async function clearDraft(name: string): Promise<void> {
  try {
    await store.remove(keyOf(name));
  } catch {
    // ignore
  }
}

/**
 * Keep `value` on the phone under `name` while it changes (a short pause
 * after typing), and hand back what was kept last time once, on open.
 *
 *   const draft = useDraft("ask", { title, body }, (d) => { setTitle(d.title ?? ""); ... });
 *   draft.clear();   // after it is sent
 *
 * `name` null switches it off. `clear` also stops a save still waiting from
 * the last key press, so a sent answer never comes back as a draft.
 */
export function useDraft<T extends Record<string, unknown>>(name: string | null, value: T, restore: (saved: Partial<T>) => void, waitMs = 400): { restored: boolean; clear: () => void } {
  const [restored, setRestored] = React.useState(false);
  const restoreRef = React.useRef(restore);
  React.useEffect(() => {
    restoreRef.current = restore;
  });
  // Read once per name.
  React.useEffect(() => {
    if (!name) return;
    let live = true;
    void loadDraft<T>(name).then((d) => {
      if (!live) return;
      if (d) restoreRef.current(d);
      setRestored(true);
    });
    return () => {
      live = false;
    };
  }, [name]);
  const json = JSON.stringify(value);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  // The value at the last clear: not saved again until something changes.
  const cleared = React.useRef<string | null>(null);
  // Write after a short pause; only once the saved copy was read, so an empty first render never wipes it.
  React.useEffect(() => {
    if (!name || !restored || json === cleared.current) return;
    cleared.current = null;
    timer.current = setTimeout(() => {
      timer.current = null;
      void saveDraft(name, JSON.parse(json) as Record<string, unknown>);
    }, waitMs);
    return () => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
    };
  }, [name, restored, json, waitMs]);
  const clear = React.useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    cleared.current = json;
    if (name) void clearDraft(name);
  }, [name, json]);
  return { restored, clear };
}
