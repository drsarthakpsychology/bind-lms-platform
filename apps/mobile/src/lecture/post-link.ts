/**
 * Checks a post link a student pastes for a lecture task: the app's copy of
 * the website's rules (src/lib/course/post-link.ts), with the same test
 * table (__tests__/r12-task-post-link.test.ts runs both side by side).
 *
 * One difference, on purpose: React Native's `URL` is not a full one (its
 * host and port readers are missing or wrong on some phones), so the link is
 * taken apart here by hand, the way a browser's `URL` would for these cases.
 * The server checks the link again and decides; this copy only lets the
 * student see a problem while typing. A link that passes is "Sent" once
 * sent, never "verified": a person opens it in the review screen.
 */

export type PostLinkKind = "linkedin" | "link";

export type PostLinkResult = { ok: true; url: string; key: string; handle: string | null } | { ok: false; message: string };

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

/** The parts of a web address this check reads, as a browser's `URL` gives them. */
export type LinkParts = { protocol: string; username: string; password: string; hostname: string; port: string; pathname: string; search: string };

const PATH_ENCODE = /[\u0000- "#<>?`{}\u007f]|[^\u0000-\u007f]/gu;
const QUERY_ENCODE = /[\u0000- "#<>'\u007f]|[^\u0000-\u007f]/gu;
const encodeChar = (ch: string) => {
  try {
    return encodeURIComponent(ch);
  } catch {
    return "";
  }
};

function dropDotSegments(path: string): string {
  const out: string[] = [];
  const segs = path.split("/").slice(1);
  segs.forEach((seg, i) => {
    const last = i === segs.length - 1;
    const s = seg.toLowerCase();
    if (s === "." || s === "%2e") {
      if (last) out.push("");
    } else if (s === ".." || s === ".%2e" || s === "%2e." || s === "%2e%2e") {
      out.pop();
      if (last) out.push("");
    } else out.push(seg);
  });
  return `/${out.join("/")}`;
}

/** Take an http(s) address apart; null when a browser would refuse it. Never throws. */
export function parseLink(link: string): LinkParts | null {
  const m = /^([a-z][a-z0-9+.-]*):\/\/([^/?#\\]*)([^?#]*)(\?[^#]*)?(#.*)?$/i.exec(link);
  if (!m) return null;
  const protocol = `${m[1]!.toLowerCase()}:`;
  if (protocol !== "http:" && protocol !== "https:") return null;
  let authority = m[2] ?? "";
  let username = "";
  let password = "";
  const at = authority.lastIndexOf("@");
  if (at >= 0) {
    const user = authority.slice(0, at);
    authority = authority.slice(at + 1);
    const colon = user.indexOf(":");
    username = colon >= 0 ? user.slice(0, colon) : user;
    password = colon >= 0 ? user.slice(colon + 1) : "";
  }
  let hostname: string;
  let port = "";
  if (authority.startsWith("[")) {
    const end = authority.indexOf("]");
    if (end < 0) return null;
    hostname = authority.slice(0, end + 1).toLowerCase();
    const rest = authority.slice(end + 1);
    if (rest && !rest.startsWith(":")) return null;
    port = rest.slice(1);
  } else {
    const colon = authority.lastIndexOf(":");
    hostname = (colon >= 0 ? authority.slice(0, colon) : authority).toLowerCase();
    port = colon >= 0 ? authority.slice(colon + 1) : "";
  }
  if (!hostname || /[\s%<>^|]/.test(hostname)) return null;
  if (port && !/^\d{1,5}$/.test(port)) return null;
  if (port && Number(port) > 65535) return null;
  if ((protocol === "https:" && port === "443") || (protocol === "http:" && port === "80")) port = "";
  else if (port) port = String(Number(port));
  const rawPath = (m[3] ?? "").replace(/\\/g, "/") || "/";
  const pathname = dropDotSegments((rawPath.startsWith("/") ? rawPath : `/${rawPath}`).replace(PATH_ENCODE, encodeChar));
  const q = m[4] ?? "";
  const search = q.length > 1 ? q.replace(QUERY_ENCODE, encodeChar) : "";
  return { protocol, username, password, hostname, port, pathname, search };
}

function parse(raw: unknown): { parsed: LinkParts } | { ok: false; message: string } {
  const text = typeof raw === "string" ? raw : "";
  if (!text.trim()) return fail(LINK_MESSAGES.empty);
  const link = extractLink(text);
  if (!link) return fail(LINK_MESSAGES.notLink);
  if (link.length > POST_LINK_MAX) return fail(LINK_MESSAGES.tooLong);
  const url = parseLink(link);
  if (!url) return fail(LINK_MESSAGES.notLink);
  if (url.username || url.password || url.port) return fail(LINK_MESSAGES.unsafe);
  return { parsed: url };
}

const POST_SLUG = /-(?:activity|ugcPost|ugcpost|share)-(\d{15,20})(?:-[A-Za-z0-9_-]*)?$/;
const URN = /^urn:li:(?:activity|share|ugcPost|ugcpost):(\d{15,20})$/;

function checkLinkedIn(url: LinkParts): PostLinkResult {
  const host = url.hostname;
  if (host === "lnkd.in" || host === "www.lnkd.in") return fail(LINK_MESSAGES.shortLink);
  if (!isLinkedInHost(host)) return fail(LINK_MESSAGES.notLinkedIn);
  const path = url.pathname.replace(/\/+$/, "").replace(/%3A/gi, ":");
  const parts = path.split("/").filter(Boolean);
  const base = "https://www.linkedin.com";

  if (parts[0] === "posts") {
    if (parts.length !== 2) return fail(LINK_MESSAGES.noPostId);
    const slug = parts[1]!;
    const m = slug.match(POST_SLUG);
    if (!m) return fail(LINK_MESSAGES.noPostId);
    const cut = slug.indexOf("_");
    const handle = cut > 0 ? safeDecode(slug.slice(0, cut)) : null;
    return { ok: true, url: `${base}/posts/${slug}`, key: `li:${m[1]}`, handle };
  }

  const feed = parts[0] === "embed" ? parts.slice(1) : parts;
  if (feed[0] === "feed" && feed[1] === "update") {
    if (feed.length !== 3) return fail(LINK_MESSAGES.noPostId);
    const m = feed[2]!.match(URN);
    if (!m) return fail(LINK_MESSAGES.noPostId);
    return { ok: true, url: `${base}/feed/update/${feed[2]!.replace(/ugcpost/, "ugcPost")}`, key: `li:${m[1]}`, handle: null };
  }

  if (parts[0] === "pulse") {
    if (parts.length !== 2 || !/^[A-Za-z0-9%_-]{3,}$/.test(parts[1]!)) return fail(LINK_MESSAGES.noPostId);
    return { ok: true, url: `${base}/pulse/${parts[1]}`, key: `li:pulse:${parts[1]!.toLowerCase()}`, handle: null };
  }

  return fail(LINK_MESSAGES.notPost);
}

function isIpHost(host: string): boolean {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith("[") || host.includes(":");
}

function checkAnyLink(url: LinkParts, schoolHosts: string[]): PostLinkResult {
  const host = url.hostname.replace(/\.$/, "");
  if (!host.includes(".") || isIpHost(host) || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) {
    return fail(LINK_MESSAGES.notPublicSite);
  }
  if (schoolHosts.some((s) => host === s || host.endsWith(`.${s}`))) return fail(LINK_MESSAGES.ownSite);
  const path = url.pathname.replace(/\/+$/, "");
  const query = url.search && url.search !== "?" ? url.search : "";
  const clean = `https://${host}${path}${query}`;
  if (clean.length > POST_LINK_MAX) return fail(LINK_MESSAGES.tooLong);
  return { ok: true, url: clean, key: `${host.replace(/^www\./, "")}${path}${query}`.toLowerCase(), handle: null };
}

/**
 * Check a pasted link for a task of this kind. Never throws.
 * `linkedin`: a LinkedIn post, activity or article link only.
 * `link`: any public https page (not an address, not this school's site).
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
