import { createStore } from "./store";

/**
 * The short line that confirms something, without a look: what it says and how long it stays.
 * The app draws it in `ToastHost` (src/ds/toast.tsx), the new app in its own frame (src/next/frame).
 */
/** One thing the toast offers, for a slip that can be taken back ("Undo"). Runs once. */
export type ToastAction = { label: string; onPress: () => void };
export type ToastState = { id: number; text: string | null; action?: ToastAction | null };
export const toastStore = createStore<ToastState>({ id: 0, text: null, action: null });
/** A toast with a button stays this long: time to read it and reach for the button. */
export const TOAST_ACTION_MS = 8000;
let timer: ReturnType<typeof setTimeout> | undefined;

/** One short line that confirms something ("Saved", "Sent"). Goes away by itself. */
/**
 * How long a toast stays: long enough to read. Short lines keep the usual
 * 2.8s; longer ones get about 60ms a letter more, up to 7s.
 */
export function toastTime(text: string): number {
  return Math.max(2800, Math.min(7000, 1600 + text.length * 60));
}

export const toast = {
  /** `opts`: how long it stays (ms), or `{ action }` for one button on the toast (it then stays 8 seconds). */
  show(text: string, opts?: number | { ms?: number; action?: ToastAction }) {
    const action = typeof opts === "object" ? (opts.action ?? null) : null;
    const ms = (typeof opts === "number" ? opts : opts?.ms) ?? (action ? Math.max(TOAST_ACTION_MS, toastTime(text)) : toastTime(text));
    if (timer) clearTimeout(timer);
    toastStore.set((s) => ({ id: s.id + 1, text, action }));
    timer = setTimeout(() => toastStore.set({ text: null, action: null }), ms);
  },
  hide() {
    if (timer) clearTimeout(timer);
    toastStore.set({ text: null, action: null });
  },
};
