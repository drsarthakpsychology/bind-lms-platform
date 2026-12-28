/**
 * The browser adds the page's full address (the Referer header) to requests to
 * our own domain, and Vercel's statistics are sent there. `beforeSend` cannot
 * change that header or the "came from" field, so those requests, and only
 * those, go out through here: site name only in the header, bare addresses in
 * the body. The site-wide Referrer-Policy stays as it is, because our own pages
 * read the path from it (src/lib/profile-photo/rules.ts).
 */
import { bareData } from "./bare-url";

const STATS = /\/(speed-)?insights\/(view|event|session|identify|group|vitals)$/;

export function isStatsUrl(input: unknown): boolean {
  try {
    const raw = typeof input === "string" ? input : input instanceof URL ? input.href : (input as Request).url;
    return STATS.test(new URL(raw, window.location.href).pathname);
  } catch {
    return false;
  }
}

let installed = false;

/** Once per page load, before the statistics scripts start. Every other request is passed on untouched. */
export function installBareRequests(): void {
  if (installed || typeof window === "undefined" || typeof window.fetch !== "function") return;
  installed = true;

  const send = window.fetch;
  window.fetch = function (this: unknown, ...args: Parameters<typeof fetch>) {
    const [input, init] = args;
    if (!isStatsUrl(input)) return send.apply(window, args);
    const next: RequestInit = { ...init, referrerPolicy: "strict-origin" };
    if (typeof next.body === "string") {
      try {
        next.body = JSON.stringify(bareData(JSON.parse(next.body)));
      } catch {
        // Not readable, so not checked: leave this count out.
        return Promise.resolve(new Response(null, { status: 204 }));
      }
    }
    return send.call(window, input, next);
  };

  // Older Safari sends the speed numbers this way, which has no referrer setting.
  if (typeof navigator.sendBeacon === "function") {
    const beacon = navigator.sendBeacon;
    navigator.sendBeacon = function (url, data) {
      if (!isStatsUrl(url)) return beacon.call(navigator, url, data);
      void window.fetch(url, { method: "POST", body: data as BodyInit, keepalive: true, mode: "no-cors" }).catch(() => {});
      return true;
    };
  }
}
