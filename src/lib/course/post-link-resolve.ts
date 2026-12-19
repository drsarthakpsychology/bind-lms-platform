import "server-only";
import { LINK_MESSAGES, linkedInHostClass, readPostLink } from "./post-link";

/**
 * Follows a link the address alone could not settle (a lnkd.in short link, a
 * LinkedIn address the reader does not know) and says where it leads. Server
 * only. docs/course/LINK_CHECKING.md has the rules in plain words.
 *
 * Off by default: see linkFollowingOn below (LINKEDIN_FOLLOW_LINKS).
 *
 * Safety policy, checked again at EVERY hop:
 *  - https only (an http redirect to an allowed host is read as https);
 *  - the host must be lnkd.in, linkedin.com or a linkedin.com subdomain, with
 *    no user name, password or port. A redirect to any other host is never
 *    fetched;
 *  - the host's addresses are looked up first and the hop is dropped when any
 *    of them is private, local or reserved;
 *  - redirects are followed by hand, 5 hops at most;
 *  - no cookies are sent or kept, and no page of ours is named as the sender;
 *  - 2.5 seconds per hop and 5 seconds in all, name lookups included;
 *  - at most 64 KB of a page is read.
 *
 * It never throws and never blocks a hand-in because LinkedIn was slow, shut
 * the door (a sign-in page, status 999, 403, 429, 5xx) or the network failed:
 * all of those answer "undecided" and the link is kept as "not checked".
 * It refuses only when the answer is clear: the link leads off LinkedIn; or,
 * for a lnkd.in short link only, it leads to a page that is plainly not a
 * post or LinkedIn says there is no such page. A www.linkedin.com address the
 * reader did not know is never refused for those two: it may be a real post.
 */

/**
 * The switch for the server visiting LinkedIn at all. OFF unless the server
 * setting LINKEDIN_FOLLOW_LINKS is "true" (also "1" or "on"). While it is off
 * nothing is ever fetched: a short link or a LinkedIn address the reader does
 * not know is accepted as pasted and the reviewer sees "Link not checked".
 */
export function linkFollowingOn(env: Record<string, string | undefined> = process.env): boolean {
  return /^(?:true|1|on)$/i.test((env.LINKEDIN_FOLLOW_LINKS ?? "").trim());
}

export const RESOLVE_POLICY = { maxHops: 5, hopTimeoutMs: 2500, totalTimeoutMs: 5000, maxBytes: 64 * 1024 } as const;

export type ResolveOutcome =
  | { outcome: "post"; url: string; key: string; handle: string | null }
  | { outcome: "refuse"; message: string; why: string }
  | { outcome: "undecided"; why: string };

export type ResolveDeps = {
  fetch: (url: string, init: RequestInit) => Promise<Response>;
  /** Every address the host name points to. */
  lookup: (host: string) => Promise<string[]>;
  now: () => number;
};

/** lnkd.in, linkedin.com and its subdomains. Nothing else is ever fetched. */
export function isAllowedHost(hostname: string): boolean {
  return linkedInHostClass(hostname) !== "other";
}

function isPrivateV4(ip: string): boolean {
  const p = ip.split(".").map((x) => Number(x));
  if (p.length !== 4 || p.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  const [a, b, c] = p as [number, number, number, number];
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 0 && (c === 0 || c === 2)) ||
    (a === 192 && b === 168) ||
    (a === 198 && (b === 18 || b === 19)) ||
    (a === 198 && b === 51 && c === 100) ||
    (a === 203 && b === 0 && c === 113) ||
    a >= 224
  );
}

/** True for an address that is private, local, reserved, or not an address at all. */
export function isPrivateAddress(ip: string): boolean {
  const s = ip.trim().toLowerCase().replace(/^\[|\]$/g, "").replace(/%.*$/, "");
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(s)) return isPrivateV4(s);
  if (!s.includes(":") || !/^[0-9a-f:.]+$/.test(s)) return true;
  // 64:ff9b::/96 (an IPv4 address reached through a translator) is never taken as public, whatever it carries.
  if (/^64:ff9b:/.test(s)) return true;
  // An IPv4 address carried inside an IPv6 one (::ffff:10.0.0.1) is judged as that IPv4 address.
  const tail = /(\d{1,3}(?:\.\d{1,3}){3})$/.exec(s);
  if (tail) return isPrivateV4(tail[1] ?? "");
  if (s === "::" || s === "::1") return true;
  const first = parseInt(s.split(":")[0] || "0", 16);
  if (s.startsWith("::ffff:")) return true; // the hex form of a carried IPv4 address: not worth the risk
  if ((first & 0xfe00) === 0xfc00) return true; // fc00::/7, private
  if ((first & 0xffc0) === 0xfe80) return true; // fe80::/10, link local
  if ((first & 0xffc0) === 0xfec0) return true; // fec0::/10, the old site-local range
  if ((first & 0xff00) === 0xff00) return true; // multicast
  if (first === 0x2001 && /^2001:0?db8:/.test(s)) return true; // documentation
  if (first === 0) return true; // ::/16, reserved and odd carried forms
  return false;
}

const defaultDeps = (): ResolveDeps => ({
  fetch: (url, init) => fetch(url, init),
  lookup: async (host) => {
    const { lookup } = await import("node:dns/promises");
    return (await lookup(host, { all: true, verbatim: true })).map((a) => a.address);
  },
  now: () => Date.now(),
});

/** A hop that may be fetched: https, an allowed host, nothing odd in the address. Null when it may not. */
function safeHop(link: string): URL | null {
  let u: URL;
  try {
    u = new URL(link);
  } catch {
    return null;
  }
  if (u.protocol === "http:" && !u.port) u.protocol = "https:";
  if (u.protocol !== "https:" || u.username || u.password || u.port) return null;
  if (!isAllowedHost(u.hostname)) return null;
  u.hash = "";
  return u;
}

async function readCapped(res: Response, max: number): Promise<string> {
  const reader = res.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (size < max) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      chunks.push(value.subarray(0, max - size));
      size += Math.min(value.byteLength, max - size);
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) {
    all.set(c, at);
    at += c.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(all);
}

const unescapeHtml = (s: string) => s.replace(/&amp;/g, "&").replace(/&#x2f;/gi, "/").replace(/&#47;/g, "/").replace(/&quot;/g, '"');

/** The page's own address, as the page states it (its canonical link, or the address it gives for sharing). */
export function statedAddresses(html: string): string[] {
  const out: string[] = [];
  const tags = html.match(/<(?:link|meta)\b[^>]{0,2000}>/gi) ?? [];
  for (const tag of tags) {
    const attr = (name: string) => new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i").exec(tag);
    const pick = (m: RegExpExecArray | null) => (m ? (m[1] ?? m[2] ?? "") : "");
    if (/^<link/i.test(tag) && /^canonical$/i.test(pick(attr("rel")).trim())) out.push(unescapeHtml(pick(attr("href"))));
    if (/^<meta/i.test(tag) && /^og:url$/i.test(pick(attr("property")).trim())) out.push(unescapeHtml(pick(attr("content"))));
  }
  return out.filter(Boolean);
}

/** LinkedIn's sign-in and join pages (the same list as WALLS in post-link.ts). */
const SIGN_IN_PATH = /^\/(?:login|login-submit|uas|authwall|signup|checkpoint|start|cold-join|m\/login)(?:\/|$)/i;

const undecided = (why: string): ResolveOutcome => ({ outcome: "undecided", why });

/**
 * Follow `startUrl` (a clean link from readPostLink with verdict cannot_tell)
 * and say whether it leads to a LinkedIn post. Never throws.
 */
export async function resolvePostLink(startUrl: string, deps: Partial<ResolveDeps> = {}): Promise<ResolveOutcome> {
  // The switch is asked here too, so no caller can reach the network while it is off.
  if (!linkFollowingOn()) return undecided("switched_off");
  const d = { ...defaultDeps(), ...deps };
  const started = d.now();
  const startedShort = readPostLink(startUrl, "linkedin").why === "short";
  const notAPost = startedShort ? LINK_MESSAGES.shortLinkAway : LINK_MESSAGES.notPost;
  const seen = new Set<string>();
  let current = startUrl;

  try {
    for (let hop = 0; hop < RESOLVE_POLICY.maxHops; hop++) {
      const url = safeHop(current);
      if (!url) return undecided("unsafe_address");
      if (seen.has(url.href)) return undecided("loop");
      seen.add(url.href);

      const timeLeft = () => RESOLVE_POLICY.totalTimeoutMs - (d.now() - started);
      if (timeLeft() <= 0) return undecided("slow");

      // The name lookup has no time limit of its own, so it is raced against the time that is left.
      let addresses: string[] | typeof TOO_SLOW;
      try {
        addresses = await within(d.lookup(url.hostname), Math.min(RESOLVE_POLICY.hopTimeoutMs, timeLeft()));
      } catch {
        return undecided("lookup_failed");
      }
      if (addresses === TOO_SLOW) return undecided("slow");
      if (!addresses.length || addresses.some(isPrivateAddress)) return undecided("private_address");

      const left = timeLeft();
      if (left <= 0) return undecided("slow");
      const signal = AbortSignal.timeout(Math.max(1, Math.min(RESOLVE_POLICY.hopTimeoutMs, left)));
      // The fetch and the reading of the page are raced as well: a fetch that ignores its signal cannot hold the hand-in.
      const answered = await within(hopOnce(d, url, signal, startedShort, notAPost, seen), left);
      if (answered === TOO_SLOW) return undecided("slow");
      if ("outcome" in answered) return answered;
      current = answered.next;
    }
    return undecided("too_many_hops");
  } catch {
    // A timeout, a dropped connection, a body that would not read: LinkedIn being slow never refuses a student.
    return undecided("network");
  }
}

const TOO_SLOW = Symbol("too slow");

/** The promise's answer, or TOO_SLOW when it has not answered in `ms`. The late answer (or failure) is dropped. */
function within<T>(work: Promise<T>, ms: number): Promise<T | typeof TOO_SLOW> {
  work.catch(() => undefined);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve(TOO_SLOW), Math.max(1, ms));
    work.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      },
    );
  });
}

/** One hop: fetch the address and read its answer. Returns the outcome, or the next address to follow. */
async function hopOnce(d: ResolveDeps, url: URL, signal: AbortSignal, startedShort: boolean, notAPost: string, seen: Set<string>): Promise<ResolveOutcome | { next: string }> {
  const res = await d.fetch(url.href, {
    method: "GET",
    redirect: "manual",
    credentials: "omit",
    cache: "no-store",
    referrerPolicy: "no-referrer",
    signal,
    headers: { accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5", "accept-language": "en", "user-agent": "Mozilla/5.0 (compatible; post-link-check)" },
  });

  if (res.status >= 300 && res.status < 400) {
    await res.body?.cancel().catch(() => undefined);
    const location = res.headers.get("location");
    if (!location) return undecided("redirect_without_address");
    let next: URL;
    try {
      next = new URL(location, url);
    } catch {
      return undecided("redirect_without_address");
    }
    if (next.protocol !== "https:" && next.protocol !== "http:") return undecided("unsafe_address");
    // Leaving LinkedIn is a clear answer, and that host is never fetched.
    if (!isAllowedHost(next.hostname)) return { outcome: "refuse", message: notAPost, why: "left_linkedin" };
    const r = readPostLink(next.href, "linkedin");
    if (r.verdict === "post" && r.url && r.key) return { outcome: "post", url: r.url, key: r.key, handle: r.handle };
    // A sign-in page, the home page or the feed is where LinkedIn sends every signed-out reader: it says nothing.
    if (r.verdict === "not_post" && (r.why === "wall" || r.why === "home")) return undecided("sign_in_page");
    // Only a short link is refused for where it leads. A LinkedIn address the reader did not know may be a
    // real post that LinkedIn bounces a signed-out server away from, so it is kept for the reviewer.
    if (r.verdict === "not_post") return startedShort ? { outcome: "refuse", message: notAPost, why: `leads_to_${r.why}` } : undecided(`leads_to_${r.why}`);
    if (r.verdict !== "cannot_tell" || !r.url) return undecided("redirect_unreadable");
    // A sign-in page that only carries the link we came from says nothing new.
    const carried = SIGN_IN_PATH.test(next.pathname);
    if (carried && seen.has(safeHop(r.url)?.href ?? "")) return undecided("sign_in_page");
    return { next: carried ? r.url : next.href };
  }

  if (res.status === 404 || res.status === 410) {
    await res.body?.cancel().catch(() => undefined);
    // The same rule: "no such page" refuses a short link only.
    return startedShort ? { outcome: "refuse", message: LINK_MESSAGES.notFound, why: "not_found" } : undecided("not_found");
  }
  if (res.status < 200 || res.status >= 300) {
    await res.body?.cancel().catch(() => undefined);
    return undecided(`status_${res.status}`);
  }

  const html = await readCapped(res, RESOLVE_POLICY.maxBytes);
  for (const stated of statedAddresses(html)) {
    const r = readPostLink(stated, "linkedin");
    if (r.verdict === "post" && r.url && r.key) return { outcome: "post", url: r.url, key: r.key, handle: r.handle };
  }
  return undecided("page_names_no_post");
}
