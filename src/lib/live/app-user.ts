import "server-only";
import { requireAppUser } from "@/lib/app-api/guard";
import { bearerToken, jwtExpired } from "@/lib/app-api/guard-rules";
import { rateLimitFast } from "@/lib/rate-limit-fast";
import { ApiFail } from "@/lib/app-api/respond";

/**
 * Who asks "has anything changed?", without the three database reads of the
 * usual check every 10 seconds. The full check (token, account, phone) runs the
 * first time and again after a minute; in between the same token on the same
 * phone is remembered by this server. What a paused account or a replaced phone
 * could still learn in that minute is one meaningless number, nothing else, and
 * every real read is checked in full as always.
 */
const REMEMBER_MS = 60_000;
const MAX = 2_000;
const known = new Map<string, { id: string; role: string; until: number }>();
export const forgetLiveUsers = () => known.clear();

export async function liveUser(req: Request, now = Date.now()): Promise<{ id: string; role: string }> {
  const token = bearerToken(req.headers.get("authorization"));
  const key = token ? `${token}|${req.headers.get("x-app-device-id") ?? ""}` : "";
  const had = known.get(key);
  let who = had && had.until > now && !jwtExpired(token!, now) ? had : null;
  if (!who) {
    const { profile } = await requireAppUser(req);
    who = { id: profile.id, role: profile.role, until: now + REMEMBER_MS };
    if (known.size >= MAX) for (const [k, v] of known) if (v.until <= now || known.size >= MAX) known.delete(k);
    known.set(key, who);
  }
  if (!rateLimitFast(`app:live:${who.id}`, 40)) throw new ApiFail("rate_limited");
  return who;
}
