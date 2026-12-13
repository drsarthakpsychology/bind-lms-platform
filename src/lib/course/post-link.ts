/**
 * Checks a post link a student pastes for a lecture task. Pure (no network,
 * no database), shared by the server and the website; the app keeps a copy
 * with the same test table (apps/mobile/src/lecture/post-link.ts).
 *
 * The server never opens the link: LinkedIn refuses servers and bots, its
 * terms forbid automated reading, and a signed-out reader cannot tell a public
 * post from a private one. A person opening the link in the review screen is
 * the real check, so a link that passes here is only "Sent", never "verified".
 */

export type PostLinkKind = "linkedin" | "link";

export type PostLinkResult =
  | {
      ok: true;
      /** The clean https link to store and show. */
      url: string;
      /** The same post, however it was pasted: "li:<id>", "li:pulse:<slug>", or host + path for other sites. */
      key: string;
      /** The LinkedIn name in the link (posts links only), else null. */
      handle: string | null;
    }
  | { ok: false; message: string };

export const POST_LINK_MAX = 600;

/** The school's own site: a task link must point somewhere else. */
export const SCHOOL_HOSTS = ["vibhapsychology.com"];

export const LINK_MESSAGES = {
  empty: "Paste the link to your post.",
  notLink: "This is not a link. Paste the full link to your post.",
  tooLong: "This link is too long. Copy the link to your post again.",
  unsafe: "This link can't be used. Copy the link to your post again.",
  shortLink: "Open your post, tap the three dots, choose Copy link to post, and paste that.",
  notLinkedIn: "This is not a LinkedIn link. Paste the link to your LinkedIn post.",
  notPost: "This is not a post. Open the post itself and copy its link.",
  noPostId: "This link has no post in it. Open the post itself and copy its link.",
  notPublicSite: "This link can't be opened by others. Paste a link to a public post.",
  ownSite: "This is a link to this school's site. Paste the link to your own post.",
} as const;

const fail = (message: string): { ok: false; message: string } => ({ ok: false, message });

const LINKEDIN_HOSTS = new Set(["linkedin.com", "www.linkedin.com", "m.linkedin.com"]);
const isLinkedInHost = (host: string) => LINKEDIN_HOSTS.has(host) || /^[a-z]{2}\.linkedin\.com$/.test(host);

/** Pull the link out of what was pasted (a share button often adds words around it). */
function extractLink(raw: string): string | null {
  const s = raw.trim();
  const run = s.match(/https?:\/\/[^\s<>"']+/i);
  if (run) return run[0].replace(/[),.;:!?\]]+$/, "");
  // No scheme: be kind to a bare LinkedIn address, nothing else.
  const bare = s.match(/^(?:(?:www\.|m\.|[a-z]{2}\.)?linkedin\.com|lnkd\.in)\/[^\s<>"']*/i);
  if (bare) return `https://${bare[0].replace(/[),.;:!?\]]+$/, "")}`;
  return null;
}

function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

function parse(raw: unknown): { parsed: URL } | { ok: false; message: string } {
  const text = typeof raw === "string" ? raw : "";
  if (!text.trim()) return fail(LINK_MESSAGES.empty);
  const link = extractLink(text);
  if (!link) return fail(LINK_MESSAGES.notLink);
  if (link.length > POST_LINK_MAX) return fail(LINK_MESSAGES.tooLong);
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return fail(LINK_MESSAGES.notLink);
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return fail(LINK_MESSAGES.notLink);
  if (url.username || url.password || url.port) return fail(LINK_MESSAGES.unsafe);
  return { parsed: url };
}

const POST_SLUG = /-(?:activity|ugcPost|ugcpost|share)-(\d{15,20})(?:-[A-Za-z0-9_-]*)?$/;
const URN = /^urn:li:(?:activity|share|ugcPost|ugcpost):(\d{15,20})$/;

function checkLinkedIn(url: URL): PostLinkResult {
  const host = url.hostname.toLowerCase();
  if (host === "lnkd.in" || host === "www.lnkd.in") return fail(LINK_MESSAGES.shortLink);
  if (!isLinkedInHost(host)) return fail(LINK_MESSAGES.notLinkedIn);
  const path = url.pathname.replace(/\/+$/, "").replace(/%3A/gi, ":");
  const parts = path.split("/").filter(Boolean);
  const base = "https://www.linkedin.com";

  if (parts[0] === "posts") {
    if (parts.length !== 2) return fail(LINK_MESSAGES.noPostId);
    const slug = parts[1];
    const m = slug.match(POST_SLUG);
    if (!m) return fail(LINK_MESSAGES.noPostId);
    const cut = slug.indexOf("_");
    const handle = cut > 0 ? safeDecode(slug.slice(0, cut)) : null;
    return { ok: true, url: `${base}/posts/${slug}`, key: `li:${m[1]}`, handle };
  }

  const feed = parts[0] === "embed" ? parts.slice(1) : parts;
  if (feed[0] === "feed" && feed[1] === "update") {
    if (feed.length !== 3) return fail(LINK_MESSAGES.noPostId);
    const m = feed[2].match(URN);
    if (!m) return fail(LINK_MESSAGES.noPostId);
    return { ok: true, url: `${base}/feed/update/${feed[2].replace(/ugcpost/, "ugcPost")}`, key: `li:${m[1]}`, handle: null };
  }

  if (parts[0] === "pulse") {
    if (parts.length !== 2 || !/^[A-Za-z0-9%_-]{3,}$/.test(parts[1])) return fail(LINK_MESSAGES.noPostId);
    return { ok: true, url: `${base}/pulse/${parts[1]}`, key: `li:pulse:${parts[1].toLowerCase()}`, handle: null };
  }

  return fail(LINK_MESSAGES.notPost);
}

function isIpHost(host: string): boolean {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith("[") || host.includes(":");
}

function checkAnyLink(url: URL, schoolHosts: string[]): PostLinkResult {
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (!host.includes(".") || isIpHost(host) || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) {
    return fail(LINK_MESSAGES.notPublicSite);
  }
  if (schoolHosts.some((s) => host === s || host.endsWith(`.${s}`))) return fail(LINK_MESSAGES.ownSite);
  // The query stays for other sites (a video link needs its ?v=); only the fragment goes.
  const path = url.pathname.replace(/\/+$/, "");
  const query = url.search && url.search !== "?" ? url.search : "";
  const clean = `https://${host}${path}${query}`;
  if (clean.length > POST_LINK_MAX) return fail(LINK_MESSAGES.tooLong);
  return { ok: true, url: clean, key: `${host.replace(/^www\./, "")}${path}${query}`.toLowerCase(), handle: null };
}

/**
 * Check a pasted link for a task of this kind. Never throws.
 * `linkedin`: a LinkedIn post, activity or article link only.
 * `link`: any public https page (not an address, not this school's site);
 * its query string is kept. LinkedIn links drop theirs (share-button tracking).
 */
export function checkPostLink(raw: unknown, kind: PostLinkKind, schoolHosts: string[] = SCHOOL_HOSTS): PostLinkResult {
  const p = parse(raw);
  if (!("parsed" in p)) return p;
  return kind === "linkedin" ? checkLinkedIn(p.parsed) : checkAnyLink(p.parsed, schoolHosts);
}

/** True when the text is only a link (used to tell a pasted link from written words). */
export function looksLikeOnlyLink(raw: string): boolean {
  return /^\s*(https?:\/\/)?[^\s]+\.[^\s]+\s*$/i.test(raw) && /\//.test(raw);
}
