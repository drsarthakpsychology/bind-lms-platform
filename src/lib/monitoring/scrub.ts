/**
 * Takes private values out of addresses before an error report leaves the server or the browser. What follows a "?"
 * or "#" can carry a one-time code, an email address or a video permission (src/lib/media/stream-token.ts), so every
 * value there is hidden, whatever its name. The page and the names stay, to find the fault with.
 */
const HIDDEN = "hidden";

/** `?name=value`, `&name=value`, `#name=value`, also when the address is itself written inside another one (%3F, %26, %23, %3D). */
const PAIR = /([?&#]|%3F|%26|%23)([^=&?#\s"<>]+?)(=|%3D)[^&#\s"<>]*/gi;
/** A video permission alone, without its address. */
const PERMISSION = /^st(=|%3D)[^&\s"#<>]+/i;
/** Next.js writes a page's query as JSON after the page's name. */
const PAGE_QUERY = /(__PAGE__(?:\?|%3F))[^\s]*/gi;

export const scrubText = (text: string): string =>
  text.replace(PAGE_QUERY, `$1${HIDDEN}`).replace(PERMISSION, `st$1${HIDDEN}`).replace(PAIR, `$1$2$3${HIDDEN}`);

/** Fields that hold a query by itself, often without its "?": as text, as pairs or as an object. */
const QUERY_FIELD = /^(query_string|search|(http|url)\.(query|fragment)|(.*\.)?x[-_]search)$/i;
/** The header in which the browser lists the open page with its query. */
const ROUTER_FIELD = /next[-_]router[-_]state[-_]tree$/i;

function hideQuery(value: unknown): unknown {
  if (typeof value === "string") {
    return value.replace(/[^?#&]+/g, (part) => {
      const at = part.indexOf("=");
      return at < 0 ? HIDDEN : `${part.slice(0, at)}=${HIDDEN}`;
    });
  }
  if (Array.isArray(value)) return value.map((v) => (Array.isArray(v) ? [v[0], HIDDEN] : hideQuery(v)));
  if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).map((k) => [k, HIDDEN]));
  return value;
}

function walk(value: unknown, seen: WeakSet<object>, depth: number): unknown {
  if (typeof value === "string") return scrubText(value);
  if (!value || typeof value !== "object" || depth > 8 || seen.has(value)) return value;
  seen.add(value);
  const bag = value as Record<string, unknown>;
  for (const key of Object.keys(bag)) {
    // Sentry's own working parts, never sent.
    if (key === "sdkProcessingMetadata") continue;
    try {
      const next = QUERY_FIELD.test(key) ? hideQuery(bag[key]) : ROUTER_FIELD.test(key) ? HIDDEN : walk(bag[key], seen, depth + 1);
      if (next !== bag[key]) bag[key] = next;
    } catch {
      /* a part that cannot be changed stays as it is */
    }
  }
  return value;
}

/** The same report, with every value from an address's query hidden. Never throws. */
export function scrubReport<T>(event: T): T {
  return walk(event, new WeakSet(), 0) as T;
}
