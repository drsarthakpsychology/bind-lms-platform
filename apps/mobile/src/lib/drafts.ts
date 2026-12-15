import * as React from "react";

import { useSession } from "@/auth";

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

/** The most a draft keeps, all its words together. A longer paste keeps its first part. */
export const DRAFT_MAX_CHARS = 20_000;

/** Text fields cut so all of them together fit in DRAFT_MAX_CHARS, in field order. */
export function capDraft(value: Record<string, unknown>): Record<string, unknown> {
  let room = DRAFT_MAX_CHARS;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value)) {
    if (typeof v !== "string") {
      out[k] = v;
      continue;
    }
    out[k] = v.slice(0, Math.max(0, room));
    room -= (out[k] as string).length;
  }
  return out;
}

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
    else await store.set(keyOf(name), JSON.stringify(capDraft(value)));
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
 * Keep `value` on the phone under `name` for the signed-in person while it
 * changes (a short pause after typing), and hand back what was kept last
 * time once, on open. Leaving the screen (Back) saves at once, so the last
 * key presses are kept too.
 *
 *   const draft = useDraft("ask", { title, body }, (d) => { setTitle(d.title ?? ""); ... });
 *   draft.clear();   // after it is sent
 *
 * `name` null, or nobody signed in, switches it off. Drafts are kept per
 * account (the user id is part of the key), so another account on the same
 * phone never gets them. `clear` also stops a save still waiting from the
 * last key press, so a sent answer never comes back as a draft.
 */
export function useDraft<T extends Record<string, unknown>>(name: string | null, value: T, restore: (saved: Partial<T>) => void, waitMs = 400): { restored: boolean; clear: () => void } {
  const userId = useSession((s) => s.me?.id ?? null);
  const key = name && userId ? `${userId}:${name}` : null;
  const [restored, setRestored] = React.useState<string | null>(null);
  const restoreRef = React.useRef(restore);
  React.useEffect(() => {
    restoreRef.current = restore;
  });
  // Read once per key.
  React.useEffect(() => {
    if (!key) return;
    let live = true;
    void loadDraft<T>(key).then((d) => {
      if (!live) return;
      if (d) restoreRef.current(d);
      setRestored(key);
    });
    return () => {
      live = false;
    };
  }, [key]);
  const json = JSON.stringify(value);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  // A save waiting for the pause after typing: what and where (written at once if the screen closes first).
  const pending = React.useRef<{ key: string; json: string } | null>(null);
  // The value at the last clear: not saved again until something changes.
  const cleared = React.useRef<string | null>(null);
  const ready = !!key && restored === key;
  // Write after a short pause; only once the saved copy was read, so an empty first render never wipes it.
  React.useEffect(() => {
    if (!key || !ready || json === cleared.current) return;
    cleared.current = null;
    pending.current = { key, json };
    timer.current = setTimeout(() => {
      timer.current = null;
      pending.current = null;
      void saveDraft(key, JSON.parse(json) as Record<string, unknown>);
    }, waitMs);
    return () => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
    };
  }, [key, ready, json, waitMs]);
  // Back, or the screen closing: the waiting save is written now.
  React.useEffect(
    () => () => {
      const p = pending.current;
      pending.current = null;
      if (p) void saveDraft(p.key, JSON.parse(p.json) as Record<string, unknown>);
    },
    [],
  );
  const clear = React.useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    pending.current = null;
    cleared.current = json;
    if (key) void clearDraft(key);
  }, [key, json]);
  return { restored: ready, clear };
}
