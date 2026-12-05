/**
 * Which in-app page the student is on the way to, so every tap that starts a
 * page change shows something at once (a thin bar at the top, the pressed
 * link dimmed, the tab bar moving to the new tab) instead of nothing until
 * the server answers.
 *
 * - navStart(url) is called by Next for every App Router page change
 *   (instrumentation-client.ts, onRouterTransitionStart), before the server
 *   has answered.
 * - navDone() is called by <NavProgress> when the address really changed.
 * - A page change that never lands (an error, a redirect back to the same
 *   page) clears itself after STUCK_MS so nothing stays dimmed.
 *
 * Plain module state (no React) so instrumentation can call it before the app
 * has hydrated. Read it in React with usePendingNav().
 */

export type PendingNav = {
  /** Path and query of the page being opened, e.g. "/study?tab=map". */
  key: string;
  /** Just the path, for matching tabs and menu items. */
  path: string;
  /** performance.now() when the change started. */
  at: number;
};

/** Long enough for a slow phone network; short enough that a lost change does not linger. */
export const STUCK_MS = 12_000;

let current: PendingNav | null = null;
let stuckTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();
/** The link a finger or mouse just pressed, so it can be marked while its page loads. */
let lastPress: { el: Element; key: string; at: number } | null = null;
let markedEl: Element | null = null;

function emit() {
  for (const l of listeners) l();
}

function now(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

/** Path + query of a URL as this site sees it, or null for another site. */
export function navKey(url: string | URL, base?: string): string | null {
  try {
    const origin = base ?? (typeof window !== "undefined" ? window.location.href : "http://localhost/");
    const u = new URL(String(url), origin);
    if (u.origin !== new URL(origin).origin) return null;
    return u.pathname + u.search;
  } catch {
    return null;
  }
}

function hereKey(): string | null {
  if (typeof window === "undefined") return null;
  return window.location.pathname + window.location.search;
}

function unmark() {
  if (markedEl) markedEl.removeAttribute("data-nav-pending");
  markedEl = null;
}

/** A page change has started (Next calls this before the server answers). */
export function navStart(url: string) {
  const key = navKey(url);
  // Another site, or only the #part changes: nothing to wait for.
  if (!key || key === hereKey()) return;
  if (current?.key === key) return;
  current = { key, path: key.split("?")[0] || "/", at: now() };
  unmark();
  if (lastPress && lastPress.key === key && now() - lastPress.at < 1_000 && lastPress.el.isConnected) {
    markedEl = lastPress.el;
    markedEl.setAttribute("data-nav-pending", "");
  }
  lastPress = null;
  if (stuckTimer) clearTimeout(stuckTimer);
  stuckTimer = setTimeout(navDone, STUCK_MS);
  emit();
}

/** The new page is showing (or the change was given up). */
export function navDone() {
  if (stuckTimer) clearTimeout(stuckTimer);
  stuckTimer = null;
  unmark();
  if (!current) return;
  current = null;
  emit();
}

export function getPendingNav(): PendingNav | null {
  return current;
}

export function subscribePendingNav(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** A link was pressed: remember it so navStart can mark it as loading. */
export function notePress(el: Element, key: string) {
  lastPress = { el, key, at: now() };
}

/**
 * True when this press should be dropped: the same page is already on its way.
 * A second tap on a slow link would otherwise ask the server again and restart
 * the wait (and on some phones push the page twice).
 */
export function isRepeatPress(key: string): boolean {
  return current !== null && current.key === key;
}

/** Tests only. */
export function resetPendingNav() {
  if (stuckTimer) clearTimeout(stuckTimer);
  stuckTimer = null;
  unmark();
  current = null;
  lastPress = null;
  listeners.clear();
}
