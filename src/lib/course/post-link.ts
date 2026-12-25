/**
 * Reads a post link a student pastes for a lecture task and says what it is.
 * Pure (no network, no database, no imports), shared by the server and the
 * website. The app keeps a word-for-word copy of everything below the
 * "shared rules" line (apps/mobile/src/lecture/post-link.ts); a test fails
 * when the two copies differ (src/lib/course/post-link.test.ts).
 *
 * The link is taken apart by hand, the way a browser's `URL` would, because
 * the phone's own `URL` is not a full one. The test table checks this reader
 * against the real `URL`.
 *
 * What the answer means (docs/course/LINK_CHECKING.md has the full rules):
 *  - post: the address is clearly one LinkedIn post or article. Accepted with
 *    no network at all.
 *  - cannot_tell: a short link (lnkd.in) or a LinkedIn address this file does
 *    not know. Accepted here; the server then follows it
 *    (src/lib/course/post-link-resolve.ts) and either finds the post, refuses
 *    it for a clear reason, or keeps it as "not checked" for the reviewer.
 *  - not_post, not_linkedin, invalid: refused, with a sentence that says what
 *    to paste instead.
 *
 * A link that passes is only "Sent", never "verified": a person opens it in
 * the review screen.
 */

// ---- shared rules: keep identical in both copies ----

export type PostLinkKind = "linkedin" | "link";

/** What a pasted link turned out to be. */
export type PostLinkVerdict = "post" | "not_post" | "not_linkedin" | "cannot_tell" | "invalid";

/** The full reading of a pasted link. `why` is a short code for tests, logs and the server's follow-up. */
export type PostLinkReading = {
  verdict: PostLinkVerdict;
  why: string;
  /** The student sentence for a refusal; null when the link is accepted. */
  message: string | null;
  /** The clean https link to store and show (post and cannot_tell only). */
  url: string | null;
  /** The same post, however it was pasted (post and cannot_tell only). */
  key: string | null;
  /** The LinkedIn name in the link (posts links only), else null. */
  handle: string | null;
  /** The link exactly as it was pasted, pulled out of any words around it. */
  original: string | null;
};

export type PostLinkResult =
  | {
      ok: true;
      /** The clean https link to store and show. */
      url: string;
      /** The same post, however it was pasted: "li:<id>", "li:pulse:<slug>", "li:short:<code>", or host + path for other sites. */
      key: string;
      /** The LinkedIn name in the link (posts links only), else null. */
      handle: string | null;
      /** False when the address alone cannot say it is a post (a short link, an unknown LinkedIn address). */
      checked: boolean;
      /** The link as it was pasted, before cleaning. */
      original: string;
    }
  | { ok: false; message: string };

/** The longest clean link that is stored. */
export const POST_LINK_MAX = 600;
/** The longest pasted link that is read at all (share links can carry long tracking tails). */
export const POST_LINK_RAW_MAX = 2000;

/** The school's own site: a task link must point somewhere else. */
export const SCHOOL_HOSTS = ["vibhapsychology.com"];

export const LINK_MESSAGES = {
  empty: "Paste the link to your post.",
  notLink: "This is not a link. Paste the full link to your post.",
  tooLong: "This link is too long. Copy the link to your post again.",
  unsafe: "This link can't be used. Copy the link to your post again.",
  shortLink: "Open your post, tap the three dots, choose Copy link to post, and paste that.",
  shortLinkAway: "This short link does not lead to a LinkedIn post. Open your post, tap the three dots, choose Copy link to post, and paste that.",
  notFound: "LinkedIn has no page at this link. Open your post, tap the three dots, choose Copy link to post, and paste that.",
  notLinkedIn: "This is not a LinkedIn link. Paste the link to your LinkedIn post.",
  notPost: "This is not a post. Open the post itself and copy its link.",
  noPostId: "This link has no post in it. Open the post itself and copy its link.",
  notPublicSite: "This link can't be opened by others. Paste a link to a public post.",
  ownSite: "This is a link to this school's site. Paste the link to your own post.",
} as const;

const LINKEDIN_BASE = "https://www.linkedin.com";

function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

/** Decode twice at most: links copied out of emails and login pages are often encoded two times. */
function deepDecode(s: string): string {
  const once = safeDecode(s);
  return /%[0-9a-f]{2}/i.test(once) ? safeDecode(once) : once;
}

// ------------------------------------------------------- taking a link apart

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
  const protocol = `${(m[1] ?? "").toLowerCase()}:`;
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

/** The query as name and value pairs, decoded. */
function queryPairs(search: string): [string, string][] {
  const out: [string, string][] = [];
  for (const piece of search.replace(/^\?/, "").split("&")) {
    if (!piece) continue;
    const eq = piece.indexOf("=");
    const name = safeDecode((eq >= 0 ? piece.slice(0, eq) : piece).replace(/\+/g, " "));
    const value = eq >= 0 ? safeDecode(piece.slice(eq + 1).replace(/\+/g, " ")) : "";
    out.push([name, value]);
  }
  return out;
}

// ------------------------------------------- pulling the link out of the text

const INVISIBLE = /[\u200b-\u200f\u2060\ufeff\u00ad]/g;
const ODD_SPACES = /[\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/g;
const TRAILING = /[),.;:!?\]>*'"\u201d\u2019\u00bb}|]+$/;
const HTTP_RUN = /https?:\/\/[^\s<>"']+/gi;
const BARE_LINKEDIN = /(^|[^A-Za-z0-9./@:_%-])((?:(?:[a-z0-9-]+\.)*linkedin\.com|(?:www\.)?lnkd\.in)(?:[/?#][^\s<>"']*)?)(?=$|[\s<>"'])/gi;

/** Tidy what was pasted: hidden characters go, odd spaces become spaces, a mistyped "https" is mended. */
function tidy(raw: string): string {
  return raw
    .replace(INVISIBLE, "")
    .replace(ODD_SPACES, " ")
    .replace(/\bh(?:tt|xx)ps?(?::[/\\]{1,3}|[/\\]{2})(?=[A-Za-z0-9[])/gi, (m) => (/^h(?:tt|xx)p[:/\\]/i.test(m) ? "http://" : "https://"))
    .replace(/(?:https?:\/\/)+(https?:\/\/)/gi, "$1")
    .trim();
}

/** The first link in the text, the way this check has always read it (used for any-site links). */
function firstLink(text: string): string | null {
  const run = text.match(/https?:\/\/[^\s<>"']+/i);
  if (run) return run[0].replace(TRAILING, "");
  // No scheme: be kind to a bare LinkedIn address, nothing else.
  const bare = text.match(/^(?:(?:[a-z0-9-]+\.)*linkedin\.com|(?:www\.)?lnkd\.in)\/[^\s<>"']*/i);
  if (bare) return `https://${bare[0].replace(TRAILING, "")}`;
  return null;
}

/** Every link in the text, in the order it was written: full links, then LinkedIn addresses typed with no "https". */
function allLinks(text: string): string[] {
  const found: { at: number; link: string }[] = [];
  let m: RegExpExecArray | null;
  HTTP_RUN.lastIndex = 0;
  while ((m = HTTP_RUN.exec(text))) found.push({ at: m.index, link: m[0].replace(TRAILING, "") });
  BARE_LINKEDIN.lastIndex = 0;
  while ((m = BARE_LINKEDIN.exec(text))) {
    const at = m.index + (m[1] ?? "").length;
    if (found.some((f) => at >= f.at && at < f.at + f.link.length)) continue;
    found.push({ at, link: `https://${(m[2] ?? "").replace(TRAILING, "")}` });
  }
  return found
    .sort((a, b) => a.at - b.at)
    .map((f) => f.link)
    .slice(0, 8);
}

// ------------------------------------------------------------ LinkedIn rules

type HostClass = "post_host" | "short" | "linkedin_other" | "other";

/** linkedin.com, www, the phone hosts and the two-letter country hosts carry posts; other LinkedIn hosts (business, learning, news) never do. */
export function linkedInHostClass(hostname: string): HostClass {
  const h = hostname.toLowerCase().replace(/\.$/, "");
  if (h === "lnkd.in" || h === "www.lnkd.in") return "short";
  if (h === "linkedin.com" || /^(?:www|m|mobile|touch|[a-z]{2})\.linkedin\.com$/.test(h) || /^(?:m|mobile|touch)\.www\.linkedin\.com$/.test(h)) return "post_host";
  if (h.endsWith(".linkedin.com")) return "linkedin_other";
  return "other";
}

const ID = "(\\d{15,20})(?!\\d)";
const URN = new RegExp(`urn:li:(activity|share|ugcpost):${ID}`, "i");
/** The short form inside a comment link, "(activity:123,456)", and the old "/feed/update/activity:123". */
const LOOSE_URN = new RegExp(`(?:^|[^a-z])(activity|share|ugcpost):${ID}`, "i");
const GROUP_URN = new RegExp(`urn:li:grouppost:(\\d{1,20})-${ID}`, "i");
const ARTICLE_URN = new RegExp(`urn:li:linkedinarticle:${ID}`, "i");
const POST_SLUG = new RegExp(`(?:^|[-_])(activity|ugcpost|share)-${ID}(?:-[A-Za-z0-9_-]*)?$`, "i");
const URN_NAMES: Record<string, string> = { activity: "activity", share: "share", ugcpost: "ugcPost" };

/** Sign-in and join pages: LinkedIn sends signed-out readers here, so they say nothing about the link itself. */
const WALLS = new Set(["login", "uas", "authwall", "signup", "checkpoint", "start", "cold-join", "login-submit"]);
/** Parts of LinkedIn that are never one post. */
const NOT_POST_SECTIONS = new Set([
  "in", "pub", "profile", "me", "company", "school", "showcase", "organization-guest", "jobs", "job", "learning", "messaging", "search", "mynetwork",
  "notifications", "groups", "events", "newsletters", "help", "legal", "products", "services", "premium", "sales", "talent", "recruiter",
  "psettings", "mypreferences", "settings", "directory", "redir", "safety", "sharing", "sharearticle", "cws", "oauth", "developers", "advice",
  "hashtag", "games", "top-content", "accessibility", "apps", "interest", "salary", "business", "pages", "campaignmanager", "ad",
]);
/** Tracking tails that say nothing about the page. Dropped from links that keep their query. */
const TRACKING = /^(?:utm_.*|trk.*|tracking.*|refid|rcm|lipi|lici|midtoken|midsig|eid|otptoken|lgcta|lgtemp|originalsubdomain|original_referer|fbclid|gclid|mcid|src|share_?id)$/i;

const reading = (verdict: PostLinkVerdict, why: string, message: string | null, rest: Partial<PostLinkReading> = {}): PostLinkReading => ({
  verdict,
  why,
  message,
  url: null,
  key: null,
  handle: null,
  original: null,
  ...rest,
});

function feedPost(kind: string, id: string, why: string): PostLinkReading {
  const name = URN_NAMES[kind.toLowerCase()] ?? "activity";
  return reading("post", why, null, { url: `${LINKEDIN_BASE}/feed/update/urn:li:${name}:${id}`, key: `li:${id}` });
}

/** A post named anywhere in this text (a path or a query), in any of LinkedIn's ways of naming one. */
function postNamedIn(text: string, why: string): PostLinkReading | null {
  const urn = URN.exec(text) ?? LOOSE_URN.exec(text);
  if (urn) return feedPost(urn[1] ?? "", urn[2] ?? "", why);
  const group = GROUP_URN.exec(text);
  if (group) return reading("post", why, null, { url: `${LINKEDIN_BASE}/feed/update/urn:li:groupPost:${group[1]}-${group[2]}`, key: `li:group:${group[1]}-${group[2]}` });
  const article = ARTICLE_URN.exec(text);
  if (article) return reading("post", why, null, { url: `${LINKEDIN_BASE}/feed/update/urn:li:linkedInArticle:${article[1]}`, key: `li:article:${article[1]}` });
  return null;
}

/** A LinkedIn link carried inside another link (a sign-in page, a search result, a chat app's redirect). */
function carriedLink(search: string, depth: number): PostLinkReading | null {
  if (depth >= 2) return null;
  for (const [, value] of queryPairs(search)) {
    const v = deepDecode(value).trim();
    if (!/linkedin\.com|lnkd\.in/i.test(v)) continue;
    const link = /^https?:\/\//i.test(v) ? v : /^(?:[a-z0-9-]+\.)*(?:linkedin\.com|lnkd\.in)(?:[/?#]|$)/i.test(v) ? `https://${v}` : null;
    if (!link) continue;
    const parts = parseLink(link);
    if (!parts || parts.username || parts.password || parts.port) continue;
    if (linkedInHostClass(parts.hostname) === "other") continue;
    return readLinkedIn(parts, depth + 1);
  }
  return null;
}

function cleanQuery(search: string): string {
  const kept = search
    .replace(/^\?/, "")
    .split("&")
    .filter((piece) => piece && !TRACKING.test(safeDecode(piece.split("=")[0] ?? "")));
  return kept.length ? `?${kept.join("&")}` : "";
}

function readLinkedIn(url: LinkParts, depth = 0): PostLinkReading {
  const host = linkedInHostClass(url.hostname);
  if (host === "other") {
    // A search result or a chat app's redirect that carries the LinkedIn link inside it.
    const inside = carriedLink(url.search, depth);
    if (inside && (inside.verdict === "post" || inside.verdict === "cannot_tell")) return inside;
    return reading("not_linkedin", "other_site", LINK_MESSAGES.notLinkedIn);
  }

  const path = url.pathname.replace(/\/+$/, "");
  if (host === "short") {
    // "lnkd.in/dAbC123", and since December 2026 "lnkd.in/p/dAbC123": every part is kept, the last one is the code.
    const code = path.split("/").filter(Boolean).join("/");
    if (!/^(?:[A-Za-z0-9_-]{1,40}\/){0,3}[A-Za-z0-9_-]{2,80}$/.test(code)) return reading("not_post", "short_no_code", LINK_MESSAGES.shortLink);
    return reading("cannot_tell", "short", null, { url: `https://lnkd.in/${code}`, key: `li:short:${code}` });
  }
  if (host === "linkedin_other") return reading("not_post", "other_linkedin_site", LINK_MESSAGES.notPost);

  // Email links start with /comm, embedded posts with /embed: the rest is the usual address.
  let raw = path.split("/").filter(Boolean);
  while (raw.length > 1 && /^(?:comm|embed)$/i.test(raw[0] ?? "")) raw = raw.slice(1);
  const seg = raw.map((s) => deepDecode(s));
  const first = (seg[0] ?? "").toLowerCase();
  const second = (seg[1] ?? "").toLowerCase();
  const wholePath = seg.join("/");
  const query = deepDecode(url.search);

  // 1. The share link: /posts/<name>_<words>-activity-<id>-<code>.
  if (first === "posts") {
    const slug = raw[1] ?? "";
    const m = POST_SLUG.exec(seg[1] ?? "");
    if (m) {
      const cut = slug.indexOf("_");
      const handle = cut > 0 ? safeDecode(slug.slice(0, cut)) : null;
      return reading("post", "posts", null, { url: `${LINKEDIN_BASE}/posts/${slug}`, key: `li:${m[2]}`, handle });
    }
  }

  // 2. A post named in the path (/feed/update/urn:li:activity:<id>, live video, a post's own numbers page) or in the query (a notification link).
  const named = postNamedIn(wholePath, first === "feed" ? "feed_update" : "path_urn") ?? postNamedIn(query, "query_urn");
  if (named) return named;

  // 3. An article.
  if (first === "pulse") {
    if (seg.length >= 2 && second !== "topics" && (seg[seg.length - 1] ?? "").length >= 3) {
      const rest = raw.slice(1).join("/");
      return reading("post", "pulse", null, { url: `${LINKEDIN_BASE}/pulse/${rest}`, key: `li:pulse:${rest.toLowerCase()}` });
    }
    return reading("not_post", "pulse_index", LINK_MESSAGES.notPost);
  }

  // 4. LinkedIn's own short link.
  if (first === "slink") {
    const code = queryPairs(url.search).find(([name]) => name.toLowerCase() === "code")?.[1] ?? "";
    if (/^[A-Za-z0-9_-]{1,40}$/.test(code)) return reading("cannot_tell", "short", null, { url: `${LINKEDIN_BASE}/slink?code=${code}`, key: `li:short:${code}` });
    return reading("not_post", "short_no_code", LINK_MESSAGES.shortLink);
  }

  // 5. A sign-in page: read the link it carries, if it carries one that says something.
  if (WALLS.has(first) || (first === "m" && second === "login")) {
    const inside = carriedLink(url.search, depth);
    if (inside && inside.why !== "home" && inside.why !== "wall") return inside;
    return reading("not_post", "wall", LINK_MESSAGES.notPost);
  }

  // 6. Pages that are never one post.
  if (!first || first === "home" || first === "hp" || (first === "feed" && second !== "update")) return reading("not_post", "home", LINK_MESSAGES.notPost);
  if (NOT_POST_SECTIONS.has(first)) return reading("not_post", "section", LINK_MESSAGES.notPost);
  if ((first === "posts" || first === "feed") && seg.length < (first === "posts" ? 2 : 3)) return reading("not_post", "cut_short", LINK_MESSAGES.noPostId);

  // 7. A LinkedIn address this file does not know (or a posts link with no post number): the server looks.
  const kept = `${path}${cleanQuery(url.search)}`;
  return reading("cannot_tell", first === "posts" || first === "feed" ? "no_post_id" : "unknown_path", null, { url: `${LINKEDIN_BASE}${kept}`, key: `li:path:${kept.toLowerCase()}` });
}

// ---------------------------------------------------------------- other sites

function isIpHost(host: string): boolean {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith("[") || host.includes(":");
}

function readAnyLink(url: LinkParts, schoolHosts: string[]): PostLinkReading {
  const host = url.hostname.replace(/\.$/, "");
  if (!host.includes(".") || isIpHost(host) || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) {
    return reading("not_post", "not_public", LINK_MESSAGES.notPublicSite);
  }
  if (schoolHosts.some((s) => host === s || host.endsWith(`.${s}`))) return reading("not_post", "own_site", LINK_MESSAGES.ownSite);
  // The query stays for other sites (a video link needs its ?v=); only the fragment goes.
  const path = url.pathname.replace(/\/+$/, "");
  const query = url.search && url.search !== "?" ? url.search : "";
  const clean = `https://${host}${path}${query}`;
  return reading("post", "any_site", null, { url: clean, key: `${host.replace(/^www\./, "")}${path}${query}`.toLowerCase() });
}

// ------------------------------------------------------------------- the check

const invalid = (why: string, message: string): PostLinkReading => reading("invalid", why, message);

function readOne(link: string, kind: PostLinkKind, schoolHosts: string[]): PostLinkReading {
  if (link.length > POST_LINK_RAW_MAX) return invalid("too_long", LINK_MESSAGES.tooLong);
  const parts = parseLink(link);
  if (!parts) return invalid("not_link", LINK_MESSAGES.notLink);
  if (parts.username || parts.password || parts.port) return invalid("unsafe", LINK_MESSAGES.unsafe);
  const r = kind === "linkedin" ? readLinkedIn(parts) : readAnyLink(parts, schoolHosts);
  if (r.url && r.url.length > POST_LINK_MAX) return invalid("too_long", LINK_MESSAGES.tooLong);
  return { ...r, original: link };
}

/** Which reading wins when the text holds several links: a post, then a link the server can follow, then the most useful refusal. */
const RANK: Record<PostLinkVerdict, number> = { post: 0, cannot_tell: 1, not_post: 2, invalid: 3, not_linkedin: 4 };

/**
 * Read a pasted link for a task of this kind. Never throws.
 * `linkedin`: a LinkedIn post, activity or article link, however it was copied.
 * `link`: any public https page (not an address, not this school's site);
 * its query string is kept. LinkedIn post links drop theirs (share tracking).
 */
export function readPostLink(raw: unknown, kind: PostLinkKind, schoolHosts: string[] = SCHOOL_HOSTS): PostLinkReading {
  const text = typeof raw === "string" ? tidy(raw) : "";
  if (!text) return invalid("empty", LINK_MESSAGES.empty);

  if (kind === "link") {
    const link = firstLink(text);
    if (!link) return invalid("not_link", LINK_MESSAGES.notLink);
    if (link.length > POST_LINK_MAX) return invalid("too_long", LINK_MESSAGES.tooLong);
    return readOne(link, kind, schoolHosts);
  }

  const links = allLinks(text);
  let best: PostLinkReading | null = null;
  for (const link of links) {
    const r = readOne(link, kind, schoolHosts);
    if (r.verdict === "post") return r;
    if (!best || RANK[r.verdict] < RANK[best.verdict]) best = r;
  }
  // A link broken over two lines by a chat app: join it and read it once more.
  if (/\s/.test(text) && /^(?:https?:\/\/|(?:[a-z0-9-]+\.)*linkedin\.com\/|(?:www\.)?lnkd\.in\/)/i.test(text)) {
    const joined = allLinks(text.replace(/\s+/g, ""))[0];
    const r = joined ? readOne(joined, kind, schoolHosts) : null;
    if (r && r.verdict === "post") return r;
  }
  return best ? takeAnyLinkedIn(best) : invalid("not_link", LINK_MESSAGES.notLink);
}

/**
 * Every LinkedIn link is taken (owner, 25 Dec 2026): a profile, a group or a
 * page is kept as pasted and the reviewer sees it was not checked. Only links
 * to other sites are still refused.
 */
function takeAnyLinkedIn(r: PostLinkReading): PostLinkReading {
  const parts = r.verdict === "not_post" && r.why !== "short_no_code" && r.original ? parseLink(r.original) : null;
  // "linkedin.com" alone, or a short link with no code, leads nowhere: still asked again.
  if (!parts || (r.why === "home" && !/[^/]/.test(parts.pathname))) return r;
  const kept = `${parts.pathname.replace(/\/+$/, "")}${cleanQuery(parts.search)}`;
  const host = linkedInHostClass(parts.hostname) === "post_host" ? "www.linkedin.com" : parts.hostname.toLowerCase().replace(/\.$/, "");
  const url = `https://${host}${kept || "/"}`;
  if (url.length > POST_LINK_MAX) return invalid("too_long", LINK_MESSAGES.tooLong);
  return { ...r, verdict: "cannot_tell", message: null, url, key: `li:path:${kept.toLowerCase()}` };
}

/**
 * Check a pasted link for a task of this kind. Never throws.
 * `ok` is true for a clear post and for a link only the server can follow
 * (`checked` false). Everything else comes back with the sentence to show.
 */
export function checkPostLink(raw: unknown, kind: PostLinkKind, schoolHosts: string[] = SCHOOL_HOSTS): PostLinkResult {
  const r = readPostLink(raw, kind, schoolHosts);
  if ((r.verdict === "post" || r.verdict === "cannot_tell") && r.url && r.key) {
    return { ok: true, url: r.url, key: r.key, handle: r.handle, checked: r.verdict === "post", original: r.original ?? r.url };
  }
  return { ok: false, message: r.message ?? LINK_MESSAGES.notLink };
}

/** True when the text is only a link (used to tell a pasted link from written words). */
export function looksLikeOnlyLink(raw: string): boolean {
  return /^\s*(https?:\/\/)?[^\s]+\.[^\s]+\s*$/i.test(raw) && /\//.test(raw);
}
