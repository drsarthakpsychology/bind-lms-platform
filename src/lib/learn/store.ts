"use client";

import * as React from "react";
import { emptyState, normalise, type LearnState } from "./engine";
import { onSaved, queueSave } from "@/lib/save/client";
import { aheadOf, mergeCopies } from "./merge";

// Joining copies lives in ./merge (shared with the server save).
export { mergeCopies } from "./merge";
/**
 * One Learn state per browser tab, shared by every Learn screen.
 * - Hydration-safe: React renders the server copy first, then this store.
 * - Mirrors to localStorage (works offline / before the DB table exists).
 * - Saves to the server (debounced) through the `save` callback.
 * On start-up the copy with more XP wins (XP only ever goes up); the server
 * clamps implausible saves, and when it does the local copy is dropped so the
 * server copy wins on the next load.
 *
 * The localStorage copy is keyed per student: `vibha-learn-v1:<user id>`. The
 * owner comes from the `owner` argument, or from the `owner` field that
 * loadLearnState() attaches to the server copy. The old shared key
 * (`vibha-learn-v1`) cannot be attributed to anyone, so it is never merged into
 * a known student's state; it is deleted once an owner is known. Only when the
 * owner is unknown (no session, test harnesses) does the store fall back to the
 * old shared key, as before.
 */
const LEGACY_KEY = "vibha-learn-v1";
const keyFor = (owner: string | null) => (owner ? `${LEGACY_KEY}:${owner}` : LEGACY_KEY);
let state: LearnState | null = null;
let stateOwner: string | null = null;
let key = LEGACY_KEY;
const listeners = new Set<() => void>();
let saveTimer: ReturnType<typeof setTimeout> | null = null;
let saveDue = 0;
let saver: ((s: LearnState) => Promise<unknown>) | null = null;

function readLocal(k: string): LearnState | null {
  try {
    const raw = window.localStorage.getItem(k);
    return raw ? normalise(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function ownerOf(server: LearnState | null, owner?: string): string | null {
  if (owner) return owner;
  const o = (server as { owner?: unknown } | null)?.owner;
  return typeof o === "string" && o ? o : null;
}

/** The student this copy belongs to, or null when unknown. */
export const learnOwner = (): string | null => stateOwner;

export function initLearnStore(server: LearnState | null, save: (s: LearnState) => Promise<unknown>, owner?: string) {
  saver = save;
  if (typeof window === "undefined") return;
  const who = ownerOf(server, owner);
  // A different student signed in on this tab (client-side navigation keeps
  // module state): start again from their own copies.
  if (state && who && who !== stateOwner) {
    state = null;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = null;
  }
  if (state) return;
  stateOwner = who;
  key = keyFor(who);
  if (who) {
    try {
      window.localStorage.removeItem(LEGACY_KEY);
    } catch {
      /* private mode */
    }
  }
  const local = readLocal(key);
  const a = server ? normalise(server) : null;
  const win = !a ? (local ?? emptyState()) : !local ? a : local.xp > a.xp ? local : a;
  const other = win === a ? local : a;
  // Things that don't earn XP (notes read, study time) are merged from both copies.
  state = other ? mergeCopies(win, other) : win;
  // The browser copy holds work the server never got (a save that failed, a
  // tab closed before the save went out): send the merged copy up now instead
  // of waiting for the student's next change.
  if (a && aheadOf(state, a)) scheduleSave(state, key);
}

function dropLocal(k: string) {
  try {
    window.localStorage.removeItem(k);
  } catch {
    /* private mode */
  }
}

const isClamped = (res: unknown) => Boolean(res && typeof res === "object" && (res as { clamped?: unknown }).clamped === true);

let unsubscribeSaved: (() => void) | null = null;

function send(next: LearnState, k: string) {
  // The save outbox keeps the copy until the server has it, retries, and
  // survives a new deployment. Before it runs, the Server Action is used.
  if (typeof window !== "undefined" && queueSave("learn", k, { state: next })) {
    unsubscribeSaved ??= onSaved("learn", (data, item) => {
      // The server refused part of this copy: stop trusting the local one.
      if (data?.clamped === true) dropLocal(item.key);
    });
    return;
  }
  saver?.(next).then(
    (res) => {
      if (isClamped(res)) dropLocal(k);
      else if (res && typeof res === "object" && (res as { ok?: unknown }).ok === false) console.warn("Learn progress was not saved; it stays in this browser and is sent with the next change.");
    },
    () => {
      /* offline: localStorage still has it, and the next load sends it up */
    },
  );
}

function scheduleSave(next: LearnState, k: string, waitMs = 600) {
  // A slow save (answers being picked) never holds back a quick one already waiting.
  const due = saveTimer && waitMs > 600 ? Math.min(saveDue, Date.now() + waitMs) : Date.now() + waitMs;
  if (saveTimer) clearTimeout(saveTimer);
  saveDue = due;
  saveTimer = setTimeout(
    () => {
      saveTimer = null;
      send(next, k);
    },
    Math.max(0, due - Date.now()),
  );
}

/** Answers picked in a test are kept in the browser at once and sent to the server at most this often, and when the page is left. */
export const SLOW_SAVE_MS = 10_000;

export function setLearnState(next: LearnState, opts: { waitMs?: number } = {}) {
  state = next;
  const k = key;
  try {
    window.localStorage.setItem(k, JSON.stringify(next));
  } catch {
    /* private mode */
  }
  listeners.forEach((l) => l());
  scheduleSave(next, k, opts.waitMs);
}

export function useLearnState(serverCopy: LearnState): LearnState {
  return React.useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state ?? serverCopy,
    () => serverCopy,
  );
}

/** Current store value outside render (effects and handlers). */
export function getLearnState(): LearnState | null {
  return state;
}

// Another tab of this student saved its copy: take in what it has, so this tab
// never sends an older copy over a mark made there.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (!state || e.key !== key || !e.newValue) return;
    let other: LearnState;
    try {
      other = normalise(JSON.parse(e.newValue));
    } catch {
      return;
    }
    const win = other.xp > state.xp ? other : state;
    const next = mergeCopies(win, win === other ? state : other);
    if (!aheadOf(next, state)) return;
    state = next;
    listeners.forEach((l) => l());
  });
}

// Closing the tab inside the 600 ms wait: queue the save now so it is not lost
// (the outbox sends it on the way out, or on the next page load).
if (typeof window !== "undefined") {
  const sendWaiting = () => {
    if (!saveTimer || !state) return;
    clearTimeout(saveTimer);
    saveTimer = null;
    send(state, key);
  };
  window.addEventListener("pagehide", sendWaiting);
  // A phone often closes a hidden page without a pagehide.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") sendWaiting();
  });
}
