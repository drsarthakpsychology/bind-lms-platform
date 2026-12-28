/**
 * What the outside statistics services may see of an address: the page, never
 * what follows a "?" or "#". Used by Vercel Analytics, Speed Insights and
 * PostHog. Pure and dependency-free, so tests and the browser share it.
 */

/** Everything before the first "?" or "#". */
export const bareUrl = (url: string): string => url.replace(/[?#][\s\S]*$/, "");

/** An address or a path loses its query; an address inside a longer text does too. */
export function bareText(text: string): string {
  if (/^(\/|\?|[a-z][a-z0-9+.-]*:\/\/)\S*$/i.test(text)) return bareUrl(text);
  return text.replace(/([a-z][a-z0-9+.-]*:\/\/[^\s?#]*)[?#]\S*/gi, "$1");
}

/** Properties PostHog copies out of a query (campaign tags, click ids, search words), with or without its prefixes. */
const FROM_QUERY = new Set([
  "search", "ph_keyword", "gad_source", "mc_cid", "gclid", "gclsrc", "dclid", "gbraid", "wbraid", "fbclid", "msclkid", "twclid",
  "li_fat_id", "igshid", "ttclid", "rdt_cid", "epik", "qclid", "sccid", "irclid", "_kx",
]);
function fromQuery(key: string): boolean {
  const name = key.replace(/^\$?(initial|session_entry)_/, "");
  return FROM_QUERY.has(name) || name.startsWith("utm_");
}

/** A copy with every address bare and every value that came out of a query left out, at any depth. */
export function bareData<T>(value: T): T {
  if (typeof value === "string") return bareText(value) as T;
  if (Array.isArray(value)) return value.map((v) => bareData(v)) as T;
  if (!value || typeof value !== "object" || value instanceof Date) return value;
  return Object.fromEntries(Object.entries(value).filter(([k]) => !fromQuery(k)).map(([k, v]) => [k, bareData(v)])) as T;
}

/** `beforeSend` for all three services. Anything that cannot be cleaned is not sent. */
export function bareEvent<T>(event: T): T | null {
  try {
    return event ? bareData(event) : null;
  } catch {
    return null;
  }
}
