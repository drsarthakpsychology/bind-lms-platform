/**
 * What the website and the job "Lecture qualities" tell each other about a lecture's video. Small rows in the
 * existing table admin_settings (server key only), so no database step is needed. Pure: the job runs outside Next.
 *
 *  lecture_prep:<lecture>  a video waits for its qualities: which one, since when, and how often it failed
 *  lecture_next:<lecture>  a new video for a lecture whose old one keeps playing until the new one is ready
 *  lecture_open:<lecture>  the lecture opens by itself at this time (src/lib/course/lecture-opening.ts)
 */
export type Prep = { key: string; since: string; tries: number; failedAt: string | null; /** The video before it, while this one plays before it was ready: kept until it is. */ old?: { bucket: string; key: string }[] };
export type NextVideo = { key: string; bucket: string; at: string; /** Its qualities, once the job has made them. */ ready: { prefix: string; seconds: number | null } | null };

export const PREP = "lecture_prep:";
export const NEXT = "lecture_next:";
export const OPEN = "lecture_open:";
export const idOf = (settingKey: string): string => settingKey.slice(settingKey.indexOf(":") + 1);

/** After this many failures the job leaves a video alone until he presses "Try preparing again". */
export const MOST_TRIES = 3;
/** The job runs every 3 hours and needs up to 3 for one lecture: after this long something is wrong. */
export const LATE_MS = 8 * 3_600_000;

const rec = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const text = (v: unknown): string | null => (typeof v === "string" && v ? v : null);

export function prepFrom(value: unknown): Prep | null {
  const v = rec(value);
  const key = text(v.key);
  const since = text(v.since);
  const old = (Array.isArray(v.old) ? v.old : []).map(rec).flatMap((o) => (text(o.bucket) && text(o.key) ? [{ bucket: text(o.bucket)!, key: text(o.key)! }] : []));
  if (!key || !since || !Number.isFinite(Date.parse(since))) return null;
  return { key, since, tries: Math.max(0, Math.floor(Number(v.tries) || 0)), failedAt: text(v.failedAt), ...(old.length ? { old } : {}) };
}

export function nextFrom(value: unknown): NextVideo | null {
  const v = rec(value);
  const key = text(v.key);
  const bucket = text(v.bucket);
  if (!key || !bucket) return null;
  const r = rec(v.ready);
  const prefix = text(r.prefix);
  const seconds = Number(r.seconds);
  return { key, bucket, at: text(v.at) ?? "", ready: prefix && /^lessons\/[0-9a-f-]{36}\/hls-\d+$/i.test(prefix) ? { prefix, seconds: seconds > 0 ? Math.round(seconds) : null } : null };
}

/** He may decide himself: it failed, it takes too long, or nobody knows since when it waits. */
export const isLate = (p: Prep | null, now: number): boolean => !p || Boolean(p.failedAt) || now - Date.parse(p.since) >= LATE_MS;

/** The order of the job: what never failed first, then the longest waiting, so one bad video never holds up the others. */
export function inTurn<J extends { lessonId: string; sourceKey: string }>(jobs: readonly J[], preps: ReadonlyMap<string, Prep>): J[] {
  const of = (j: J) => {
    const p = preps.get(j.lessonId);
    return p?.key === j.sourceKey ? p : null;
  };
  return jobs
    .filter((j) => (of(j)?.tries ?? 0) < MOST_TRIES)
    .sort((a, b) => (of(a)?.tries ?? 0) - (of(b)?.tries ?? 0) || (of(a)?.since ?? "").localeCompare(of(b)?.since ?? ""));
}
