import "server-only";
import { createHash } from "node:crypto";
import { appUrl } from "@/lib/app-url";
import { allRowsIn } from "@/lib/db/all-rows";
import { createAdminClient } from "@/lib/supabase/server";
import { lockFor, publicKeyOf, realEndpoint, signedBy, type Browser } from "./crypto";

/**
 * Notices in the phone's browser (table web_push_browsers), beside the app's
 * own. Off, and not shown anywhere, until both are there: the key
 * WEB_PUSH_PRIVATE_KEY (node scripts/web-push-key.mjs makes it) and the
 * database step 2026_12_24_web_push.sql.
 *
 * A row belongs to one sign-in: it holds a hash of that sign-in's token. Signed
 * out, signed in elsewhere, or paused, the token no longer matches and nothing
 * more is sent to that browser, so a shared phone never shows someone else's
 * notices.
 */
const TABLE = "web_push_browsers";
/** A phone, a tablet and a computer, with room for one more. */
const MAX_BROWSERS = 4;
export type WebNotice = { userId: string; title: string; body: string; href: string };
export type WebTarget = Browser & { id: string; userId: string };

const key = () => process.env.WEB_PUSH_PRIVATE_KEY?.trim() || null;
export const sessionHash = (token: string) => createHash("sha256").update(token).digest("hex");

function db() {
  try {
    return process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : null;
  } catch {
    return null;
  }
}

/** The public key for the browser, or null while web notices cannot work. */
export async function webNoticeKey(): Promise<string | null> {
  const k = key();
  const pub = k ? publicKeyOf(k) : null;
  const d = pub ? db() : null;
  if (!pub || !d) return null;
  const { error } = await d.from(TABLE).select("id").limit(1);
  return error ? null : pub;
}

/** Keep this browser for this student and this sign-in. */
export async function saveBrowser(userId: string, sessionToken: string, b: Browser): Promise<boolean> {
  const d = db();
  if (!d || !key() || !realEndpoint(b.endpoint)) return false;
  const now = new Date().toISOString();
  const { error } = await d.from(TABLE).upsert({ endpoint: b.endpoint, user_id: userId, p256dh: b.p256dh, auth: b.auth, session_hash: sessionHash(sessionToken), updated_at: now }, { onConflict: "endpoint" });
  if (error) return false;
  const { data } = await d.from(TABLE).select("id").eq("user_id", userId).order("updated_at", { ascending: false });
  const old = (data ?? []).slice(MAX_BROWSERS).map((r) => r.id as string);
  if (old.length) await d.from(TABLE).delete().in("id", old);
  return true;
}

export async function dropBrowser(userId: string, endpoint: string): Promise<boolean> {
  const d = db();
  if (!d) return false;
  return !(await d.from(TABLE).delete().eq("user_id", userId).eq("endpoint", endpoint)).error;
}

/** The browsers of these people that are still signed in. Empty before the key and the database step. */
export async function webTargets(userIds: readonly string[]): Promise<WebTarget[]> {
  const d = userIds.length && key() ? db() : null;
  if (!d) return [];
  const rows = await allRowsIn<{ id: string; user_id: string; endpoint: string; p256dh: string; auth: string; session_hash: string }>(userIds, (c) => d.from(TABLE).select("id, user_id, endpoint, p256dh, auth, session_hash").in("user_id", c).order("id"));
  if (rows.error || !rows.data?.length) return [];
  const people = await allRowsIn<{ id: string; status: string | null; active_session_token: string | null }>(rows.data.map((r) => r.user_id), (c) => d.from("profiles").select("id, status, active_session_token").in("id", c).order("id"));
  const live = new Map((people.data ?? []).filter((p) => p.active_session_token && p.status !== "blocked" && p.status !== "paused").map((p) => [p.id, sessionHash(p.active_session_token as string)]));
  return rows.data.filter((r) => live.get(r.user_id) === r.session_hash && realEndpoint(r.endpoint)).map((r) => ({ id: r.id, userId: r.user_id, endpoint: r.endpoint, p256dh: r.p256dh, auth: r.auth }));
}

/** What the browser is given. The link is a page of ours, never another site. */
export function noticeText(n: Pick<WebNotice, "title" | "body" | "href">): string {
  const url = /^\/(?![/\\])/.test(n.href) ? n.href : "/notifications";
  return JSON.stringify({ title: n.title.slice(0, 140), body: n.body.slice(0, 300), url });
}

/** Send, eight at a time. Answers how many were taken; a browser that is gone is forgotten. Never throws. */
export async function sendWebNotices(notices: readonly WebNotice[], targets: readonly WebTarget[], ttlSeconds: number, f: typeof fetch = fetch): Promise<number> {
  const k = key();
  if (!k || !notices.length || !targets.length) return 0;
  const jobs = notices.flatMap((n) => targets.filter((t) => t.userId === n.userId).map((t) => ({ n, t })));
  const gone: string[] = [];
  let taken = 0;
  let refused = 0;
  const one = async ({ n, t }: (typeof jobs)[number]) => {
    try {
      const res = await f(t.endpoint, {
        method: "POST",
        headers: { Authorization: signedBy(k, t.endpoint, appUrl()), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: String(ttlSeconds), Urgency: "high" },
        body: new Uint8Array(lockFor(t, noticeText(n))),
        redirect: "error",
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) taken++;
      else {
        refused++;
        // 404 and 410: the student switched it off or removed the browser.
        if (res.status === 404 || res.status === 410) gone.push(t.id);
      }
    } catch {
      refused++;
    }
  };
  for (let i = 0; i < jobs.length; i += 8) await Promise.all(jobs.slice(i, i + 8).map(one));
  if (gone.length) await db()?.from(TABLE).delete().in("id", gone).then(() => undefined, () => undefined);
  console.info(`web notices: ${jobs.length} to send, ${taken} taken, ${refused} refused`);
  return taken;
}
