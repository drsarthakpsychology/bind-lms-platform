/**
 * Takes the secret part out of video addresses before an error report leaves the server or the browser. A video
 * address carries its permission in `st=` (src/lib/media/stream-token.ts, app-stream-token.ts); the app's lasts for
 * hours, so it must not lie in anybody's logs.
 */
const SECRET = /(^|[?&]|%3F|%26)st(=|%3D)[^&\s"'#<>]+/gi;

export const scrubText = (text: string): string => text.replace(SECRET, "$1st$2hidden");

function walk(value: unknown, seen: WeakSet<object>, depth: number): unknown {
  if (typeof value === "string") return scrubText(value);
  if (!value || typeof value !== "object" || depth > 8 || seen.has(value)) return value;
  seen.add(value);
  const bag = value as Record<string, unknown>;
  for (const key of Object.keys(bag)) {
    // Sentry's own working parts, never sent.
    if (key === "sdkProcessingMetadata") continue;
    try {
      const next = walk(bag[key], seen, depth + 1);
      if (next !== bag[key]) bag[key] = next;
    } catch {
      /* a part that cannot be changed stays as it is */
    }
  }
  return value;
}

/** The same report, with every video permission in it hidden. Never throws. */
export function scrubReport<T>(event: T): T {
  return walk(event, new WeakSet(), 0) as T;
}
