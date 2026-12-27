"use client";

import * as React from "react";
import { isAdminDraft, packDraft, unpackDraft } from "@/lib/drafts/admin-drafts";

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
 * `settle(sent)` does the same but leaves the words on the screen, for a box
 * that stays open after its save. Words typed while the save ran are kept.
 *
 * Only what a person changed is stored: a box that starts from saved words
 * (`initialValue`) stores nothing until they are edited, so an old copy never
 * comes back over newer saved words.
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
 *
 * Keys that begin "admin-" are the admin's own writing: kept 14 days, and
 * cleared at log out (lib/drafts/admin-drafts.ts). For those only:
 * `startedFrom` (the saved text now) and `goesTo` (who it is for now) say what
 * the words belong to. When a stored draft belongs to something else it is not
 * put in the box: it comes back as `held`, to offer (components/admin/unsent-words.tsx).
 */
export function useDraft(key: string, initialValue = "", options?: { adoptFrom?: string; startedFrom?: string; goesTo?: string }) {
  const adoptFrom = options?.adoptFrom;
  const admin = isAdminDraft(key);
  /** The people can change while writing; the saved text is the one the first change was made on. */
  const goesTo = options?.goesTo;
  const now = goesTo ?? options?.startedFrom ?? "";
  const nowRef = React.useRef(now);
  React.useEffect(() => {
    nowRef.current = now;
  }, [now]);
  const [heldState, setHeld] = React.useState<{ key: string; text: string } | null>(null);
  const held = heldState?.key === key ? heldState.text : null;
  const initialValueRef = React.useRef(initialValue);
  React.useEffect(() => {
    initialValueRef.current = initialValue;
  }, [initialValue]);
  const [state, setState] = React.useState({ key, value: initialValue, restored: false, edited: false, base: now });
  // A value held for another key is never this key's value.
  const { value, restored, edited, base } = state.key === key ? state : { value: initialValue, restored: false, edited: false, base: now };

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
      let found = raw;
      if (admin && raw != null) {
        const d = unpackDraft(raw);
        const other = d && d.base !== nowRef.current;
        found = d && !other ? d.text : null;
        // Words that are the saved ones by now are no draft any more.
        if (!d || (other && d.text.trim() === initialValueRef.current.trim())) clearDraft(key);
        else if (other) setHeld({ key, text: d.text });
      }
      setState((prev) => ({ key, value: found ?? (prev.key === key ? prev.value : initialValueRef.current), restored: true, edited: found != null || (prev.key === key && prev.edited), base: found == null && prev.key === key ? prev.base : nowRef.current }));
    }, 0);
    return () => window.clearTimeout(id);
  }, [key, adoptFrom, admin]);

  // Autosave on every change once restored (skip the very first restore write).
  // Empty drafts are removed, not persisted: same contract as the journal.
  React.useEffect(() => {
    if (!restored || !edited) return;
    try {
      if (value.trim() && value !== initialValue) {
        const belongs = goesTo ?? base;
        const stored = admin ? unpackDraft(localStorage.getItem(`draft:${key}`)) : null;
        // Only looking at a draft does not make it younger.
        if (stored?.text === value && stored.base === belongs) return;
        localStorage.setItem(`draft:${key}`, admin ? packDraft(value, belongs) : value);
      } else {
        localStorage.removeItem(`draft:${key}`);
      }
    } catch {
      // storage unavailable. Nothing to do
    }
  }, [key, value, restored, edited, initialValue, admin, goesTo, base]);

  const setValue = React.useCallback(
    (next: string) =>
      setState((prev) => {
        const same = prev.key === key;
        const begun = same && prev.edited;
        return { key, value: next, restored: same && prev.restored, edited: begun || next !== (same ? prev.value : initialValueRef.current), base: begun ? prev.base : nowRef.current };
      }),
    [key],
  );

  const clear = React.useCallback(() => {
    setState((prev) => ({ key, value: initialValue, restored: prev.key === key ? prev.restored : false, edited: false, base: nowRef.current }));
    try {
      localStorage.removeItem(`draft:${key}`);
    } catch {
      // ignore
    }
  }, [key, initialValue]);

  const settle = React.useCallback(
    (sent: string) => {
      setState((prev) => (prev.key === key && prev.value === sent ? { ...prev, edited: false } : prev));
      try {
        const raw = localStorage.getItem(`draft:${key}`);
        if ((admin ? unpackDraft(raw)?.text : raw) === sent) localStorage.removeItem(`draft:${key}`);
      } catch {
        // ignore
      }
    },
    [key, admin],
  );

  /** Put the held words in the box, as words for what is open now. */
  const takeHeld = React.useCallback(() => {
    if (held == null) return;
    setState((prev) => ({ key, value: held, restored: prev.key === key && prev.restored, edited: true, base: nowRef.current }));
    setHeld(null);
  }, [key, held]);

  /** Offer words again (Undo after takeHeld). */
  const offer = React.useCallback((text: string) => setHeld({ key, text }), [key]);

  /** Throw the held words away. New words typed since then are kept. */
  const dropHeld = React.useCallback(() => {
    setHeld(null);
    if (!edited) clearDraft(key);
  }, [key, edited]);

  const saved = React.useMemo(
    () => !restored || value === initialValue,
    [value, initialValue, restored],
  );

  return { value, setValue, saved, restored, clear, settle, edited, held, takeHeld, offer, dropHeld };
}

export type Draft = ReturnType<typeof useDraft>;

/** Remove a stored draft by key, for a box that is no longer on screen when its send is saved. */
export function clearDraft(key: string): void {
  try {
    localStorage.removeItem(`draft:${key}`);
  } catch {
    // ignore
  }
}
