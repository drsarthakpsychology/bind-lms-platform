import { createHash } from "node:crypto";

/**
 * Several browsers for admins, as pure functions (no database).
 *
 * Students keep the one-browser rule exactly as before: profiles.active_session_token
 * must equal the browser's plms_session cookie (src/lib/auth/session.ts).
 *
 * Admins (Super Admin "admin" and View Admin "view_admin", the same roles the
 * app's phone rule leaves out: APP_RULES.deviceExemptRoles) may be signed in
 * on up to MAX_ADMIN_BROWSERS browsers at once. Each browser's sign-in is one
 * entry in a short list kept on the server (admin_settings, key
 * "web_sessions:<user id>", service role only). An entry holds only a SHA-256
 * of the browser's token, never the token itself, so the stored list cannot
 * be turned back into a working cookie.
 *
 * The role is read on every request: an account moved back to student is
 * checked by the one-browser rule again at once, and this list is ignored.
 */

export const MAX_ADMIN_BROWSERS = 5;
/** Phones an admin may have signed in at once (src/lib/app-api/devices.ts). */
export const MAX_ADMIN_PHONES = 5;
/** How often "last seen" is written for a browser. */
export const SEEN_EVERY_MS = 10 * 60_000;

/** Roles allowed several devices. Kept equal to APP_RULES.deviceExemptRoles (a test checks). */
export const MANY_DEVICE_ROLES: readonly string[] = ["admin", "view_admin"];

export function allowsManyDevices(role: string | null | undefined): boolean {
  return typeof role === "string" && MANY_DEVICE_ROLES.includes(role);
}

export type AdminBrowser = {
  /** SHA-256 (hex) of the browser's plms_session token. */
  h: string;
  /** When this browser signed in (ISO). */
  at: string;
  /** Last request seen from it (ISO), written at most every SEEN_EVERY_MS. */
  seen: string | null;
  /** "Chrome on Windows" and the like, from the browser's own description. */
  label: string;
};

const HEX64 = /^[0-9a-f]{64}$/;

export function tokenHash(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

/** The id the Settings screen uses for one browser: a short piece of the hash (never the token). */
export function browserId(entry: Pick<AdminBrowser, "h">): string {
  return entry.h.slice(0, 16);
}

function iso(v: unknown): string | null {
  return typeof v === "string" && Number.isFinite(Date.parse(v)) ? v : null;
}

/** The stored list, newest first, at most MAX_ADMIN_BROWSERS, odd entries dropped. */
export function parseBrowsers(value: unknown): AdminBrowser[] {
  const raw = (value as { sessions?: unknown } | null)?.sessions;
  if (!Array.isArray(raw)) return [];
  const out: AdminBrowser[] = [];
  const seen = new Set<string>();
  for (const e of raw) {
    const o = e as Record<string, unknown> | null;
    const h = typeof o?.h === "string" ? o.h : "";
    const at = iso(o?.at);
    if (!HEX64.test(h) || !at || seen.has(h)) continue;
    seen.add(h);
    out.push({ h, at, seen: iso(o?.seen), label: typeof o?.label === "string" ? o.label.slice(0, 60) : "Browser" });
    if (out.length >= MAX_ADMIN_BROWSERS) break;
  }
  return out;
}

export function storedValue(list: readonly AdminBrowser[]): { v: 1; sessions: AdminBrowser[] } {
  return { v: 1, sessions: list.slice(0, MAX_ADMIN_BROWSERS) };
}

export function findToken(list: readonly AdminBrowser[], token: string | null | undefined): AdminBrowser | null {
  if (!token) return null;
  const h = tokenHash(token);
  return list.find((e) => e.h === h) ?? null;
}

/**
 * The list after a new sign-in: the new browser first, the oldest dropped past
 * the limit. `adopt` is the browser that was signed in before this feature (the
 * token then in profiles.active_session_token): it is kept, so turning the
 * feature on signs nobody out. It goes in only when the list is still new.
 */
export function withSignIn(list: readonly AdminBrowser[], token: string, now: number, label: string, adopt?: { token: string | null; fresh: boolean }): { list: AdminBrowser[]; dropped: AdminBrowser[] } {
  const at = new Date(now).toISOString();
  const h = tokenHash(token);
  const rest = list.filter((e) => e.h !== h);
  if (adopt?.fresh && adopt.token && adopt.token !== token) {
    const ah = tokenHash(adopt.token);
    if (!rest.some((e) => e.h === ah)) rest.push({ h: ah, at, seen: null, label: "Browser signed in earlier" });
  }
  const all = [{ h, at, seen: at, label: label.slice(0, 60) || "Browser" }, ...rest];
  return { list: all.slice(0, MAX_ADMIN_BROWSERS), dropped: all.slice(MAX_ADMIN_BROWSERS) };
}

/** The list without the browser whose id (browserId) or hash is given. */
export function withoutBrowser(list: readonly AdminBrowser[], idOrHash: string): AdminBrowser[] {
  if (!idOrHash) return [...list];
  return list.filter((e) => e.h !== idOrHash && browserId(e) !== idOrHash);
}

/** Only this browser left ("Sign out all other devices"). */
export function onlyThis(list: readonly AdminBrowser[], token: string): AdminBrowser[] {
  const mine = findToken(list, token);
  return mine ? [mine] : [];
}

/** The list with this browser's "last seen" moved to now, or null when it is recent enough (no write). */
export function withSeen(list: readonly AdminBrowser[], token: string, now: number): AdminBrowser[] | null {
  const mine = findToken(list, token);
  if (!mine) return null;
  const last = mine.seen ? Date.parse(mine.seen) : 0;
  if (now - last < SEEN_EVERY_MS) return null;
  const seen = new Date(now).toISOString();
  return list.map((e) => (e.h === mine.h ? { ...e, seen } : e));
}

/** A short, plain name for a browser from its User-Agent ("Chrome on Windows"). */
export function browserLabel(ua: string | null | undefined): string {
  const s = ua ?? "";
  const browser = /Edg\//.test(s)
    ? "Edge"
    : /OPR\/|Opera/.test(s)
      ? "Opera"
      : /Firefox\//.test(s)
        ? "Firefox"
        : /Chrome\/|CriOS\//.test(s)
          ? "Chrome"
          : /Safari\//.test(s)
            ? "Safari"
            : "Browser";
  const os = /iPhone|iPad|iPod/.test(s)
    ? "iPhone or iPad"
    : /Android/.test(s)
      ? "Android"
      : /Windows/.test(s)
        ? "Windows"
        : /Mac OS X|Macintosh/.test(s)
          ? "Mac"
          : /CrOS/.test(s)
            ? "Chromebook"
            : /Linux/.test(s)
              ? "Linux"
              : "";
  return os ? `${browser} on ${os}` : browser;
}
