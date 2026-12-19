"use client";

import * as React from "react";

/**
 * useDraft: localStorage-backed autosave for composer/editor surfaces.
 *
 * The mobile principle (T46/T48): partially-entered state must survive
 * navigation, a sheet opening, orientation change, or an accidental refresh.
 * This hook autosaves the draft to localStorage under `key` and restores it
 * after hydration (deferred so the initial render is stable and there is no
 * setState-in-effect lint).
 *
 *   const { value, setValue, saved, clear } = useDraft("wall-composer", "");
 *
 * `saved` is true once the current value matches what's persisted (or the
 * value is empty): render "Draft saved." / a quiet dot off that.
 * `clear()` wipes the persisted draft after a successful submit.
 *
 * SSR note: the initial value is the in-memory default; the restore happens
 * in an effect after hydration, so no hydration mismatch. The draft is
 * keyed per user context by the caller (include the user id in `key`).
 *
 * The key may change while mounted (one reply box that moves between posts):
 * the text then belongs to its own key only. Nothing typed under the old key
 * is shown or saved under the new one, and the new key's stored draft is read.
 *
 * `adoptFrom`: an older key this draft used to be stored under. A draft found
 * there is moved to `key` once (only when `key` has none), so text typed
 * before a key change is not lost.
 */
export function useDraft(key: string, initialValue = "", options?: { adoptFrom?: string }) {
  const adoptFrom = options?.adoptFrom;
  const initialValueRef = React.useRef(initialValue);
  React.useEffect(() => {
    initialValueRef.current = initialValue;
  }, [initialValue]);
  const [state, setState] = React.useState({ key, value: initialValue, restored: false });
  // A value held for another key is never this key's value.
  const { value, restored } = state.key === key ? state : { value: initialValue, restored: false };

  // Restore once per key, after hydration. Deferred (setTimeout 0) so it neither
  // races hydration nor sets state synchronously inside the effect body: matches
  // the journal autosave pattern (react-hooks/set-state-in-effect).
  React.useEffect(() => {
    const id = window.setTimeout(() => {
      let raw: string | null = null;
      try {
        raw = localStorage.getItem(`draft:${key}`);
        if (adoptFrom && adoptFrom !== key) {
          const old = localStorage.getItem(`draft:${adoptFrom}`);
          if (old != null) {
            if (raw == null && old.trim()) {
              raw = old;
              localStorage.setItem(`draft:${key}`, old);
            }
            localStorage.removeItem(`draft:${adoptFrom}`);
          }
        }
      } catch {
        // private mode / storage disabled: autosave degrades to memory-only
      }
      const found = raw;
      setState((prev) => ({ key, value: found ?? (prev.key === key ? prev.value : initialValueRef.current), restored: true }));
    }, 0);
    return () => window.clearTimeout(id);
  }, [key, adoptFrom]);

  // Autosave on every change once restored (skip the very first restore write).
  // Empty drafts are removed, not persisted: same contract as the journal.
  React.useEffect(() => {
    if (!restored) return;
    try {
      if (value.trim()) {
        localStorage.setItem(`draft:${key}`, value);
      } else {
        localStorage.removeItem(`draft:${key}`);
      }
    } catch {
      // storage unavailable. Nothing to do
    }
  }, [key, value, restored]);

  const setValue = React.useCallback(
    (next: string) => setState((prev) => ({ key, value: next, restored: prev.key === key ? prev.restored : false })),
    [key],
  );

  const clear = React.useCallback(() => {
    setState((prev) => ({ key, value: initialValue, restored: prev.key === key ? prev.restored : false }));
    try {
      localStorage.removeItem(`draft:${key}`);
    } catch {
      // ignore
    }
  }, [key, initialValue]);

  const saved = React.useMemo(
    () => !restored || value === initialValue,
    [value, initialValue, restored],
  );

  return { value, setValue, saved, restored, clear };
}

/** Remove a stored draft by key, for a box that is no longer on screen when its send is saved. */
export function clearDraft(key: string): void {
  try {
    localStorage.removeItem(`draft:${key}`);
  } catch {
    // ignore
  }
}
