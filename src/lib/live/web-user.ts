import "server-only";
import { cookies } from "next/headers";
import { verifyClaims } from "@/lib/auth/claims";
import { getSession, SESSION_COOKIE } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

/**
 * Who asks "has anything changed?" on the website. The same question comes from every open page, so a person who was
 * just checked is remembered for some seconds, by the verified sign-in and this browser's own token (the app does the
 * same, ./app-user.ts). Only one number and "closed or not" is ever given out on it; every page and every piece of
 * data still asks getSession.
 */
export const REMEMBER_MS = 45_000;
const MAX = 2_000;
type Who = { id: string; role: string };
const known = new Map<string, Who & { until: number }>();
export const forgetWebUsers = () => known.clear();

/** "retry": it could not be checked just now. null: not signed in. */
export async function webLiveUser(now = Date.now()): Promise<Who | "retry" | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (token && known.size) {
    const { claims } = await verifyClaims((await createClient()).auth);
    const had = claims ? known.get(`${claims.sub}|${token}`) : undefined;
    if (had && had.until > now) return { id: had.id, role: had.role };
  }
  const s = await getSession();
  if (s.status === "unavailable") return "retry";
  if (s.status !== "ok") return null;
  const who = { id: s.profile.id, role: s.profile.role };
  if (token) {
    if (known.size >= MAX) for (const [k, v] of known) if (v.until <= now || known.size >= MAX) known.delete(k);
    known.set(`${who.id}|${token}`, { ...who, until: now + REMEMBER_MS });
  }
  return who;
}
