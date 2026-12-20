import "server-only";

/**
 * Per-(viewer, lesson) stream verdict cache.
 *
 * The stream proxy is the hot path: one request per 6-second segment. Each
 * request was doing ~4 serialized DB/auth round-trips (session, enrollment,
 * lesson resolution) before the first byte. The verdict is stable for the
 * lifetime of the stream token (5 minutes): the token already HMAC-binds
 * (uid, lessonId, courseId, expiry), so a cached verdict is no wider a window
 * than the token itself.
 *
 * Cache key: `${uid}:${lessonId}`. TTL = 5 minutes (token life). Same
 * module-level-Map pattern as the fast rate limiter; a short TTL bounds growth
 * and an explicit sweep keeps the map small.
 */

/**
 * One minute, not the token's five: a lecture taken away from someone stops
 * playing within a minute on every server, even mid-video (the server that
 * saved the change forgets at once, see forgetStreamVerdicts). One access
 * check a minute per viewer is still nothing next to one per segment.
 */
export const VERDICT_TTL_MS = 60 * 1000;
const TTL_MS = VERDICT_TTL_MS;

type Verdict = {
  ok: boolean;
  reason?: string;
  /** The resolved stream (null when the lesson has no media). */
  resolved: import("./proxy-client").ResolvedStream | null;
  /** Enrollment re-check passed. */
  authorized: boolean;
  /** The browser session (plms_session) that passed the full check. Chunk
   *  requests may skip the session lookup only when they carry this cookie. */
  session?: string | null;
};

const cache = new Map<string, { v: Verdict; expiresAt: number }>();

export function getStreamVerdict(uid: string, lessonId: string): Verdict | null {
  const hit = cache.get(`${uid}:${lessonId}`);
  if (!hit) return null;
  if (hit.expiresAt <= Date.now()) {
    cache.delete(`${uid}:${lessonId}`);
    return null;
  }
  return hit.v;
}

export function setStreamVerdict(
  uid: string,
  lessonId: string,
  v: Verdict,
): void {
  cache.set(`${uid}:${lessonId}`, { v, expiresAt: Date.now() + TTL_MS });
  if (cache.size > 10_000) {
    const now = Date.now();
    for (const [k, entry] of cache) {
      if (entry.expiresAt <= now) cache.delete(k);
    }
  }
}

/**
 * Forget cached verdicts for these lectures (for one viewer, or everyone),
 * so a taken-away lecture is checked again on its next request. Website and
 * app entries are both dropped ("<uid>:<lesson>" and "app:<uid>:<lesson>").
 * Only this server's memory: other servers drop theirs within VERDICT_TTL_MS.
 */
export function forgetStreamVerdicts(lessonIds: Iterable<string>, uid?: string): void {
  const lessons = new Set(lessonIds);
  if (!lessons.size) return;
  for (const k of [...cache.keys()]) {
    const cut = k.lastIndexOf(":");
    if (cut < 0 || !lessons.has(k.slice(cut + 1))) continue;
    const who = k.slice(0, cut).replace(/^app:/, "");
    if (uid === undefined || who === uid) cache.delete(k);
  }
}
