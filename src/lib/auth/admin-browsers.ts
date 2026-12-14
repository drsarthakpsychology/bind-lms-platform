import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { browserId, findToken, onlyThis, parseBrowsers, storedValue, tokenHash, withoutBrowser, withSeen, withSignIn, type AdminBrowser } from "./admin-browsers-rules";

/**
 * The admin's signed-in browsers (see admin-browsers-rules.ts), kept in the
 * existing admin_settings table under "web_sessions:<user id>". That table has
 * row level security with no policies: only the server (service role) can
 * read or write it, never a browser or the app.
 *
 * Every change is compare-and-swap on updated_at, so two sign-ins at the same
 * moment cannot drop each other or grow the list past the limit: the loser
 * reads again and retries.
 *
 * No row yet for an admin: they have not signed in since this shipped, and the
 * old one-browser check still decides (session.ts). The table missing (a
 * database without it) or no service key: the same, the old rule.
 */

type Db = ReturnType<typeof createAdminClient>;

const keyOf = (userId: string) => `web_sessions:${userId}`;
const TRIES = 5;

function db(): Db | null {
  try {
    return process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : null;
  } catch {
    return null;
  }
}

function tableMissing(error: { code?: string; message?: string }): boolean {
  return error.code === "42P01" || error.code === "PGRST205" || /admin_settings/.test(error.message ?? "") && /does not exist|schema cache/i.test(error.message ?? "");
}

/** The database answered with a real error (not "no such table"): the caller must not guess. */
export class AdminBrowsersUnavailable extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AdminBrowsersUnavailable";
  }
}

type Loaded = { exists: boolean; list: AdminBrowser[]; stamp: string | null };

/** null: the store cannot be used here (no table, no service key). Throws on a real database error. */
async function load(d: Db, userId: string): Promise<Loaded | null> {
  const { data, error } = await d.from("admin_settings").select("value, updated_at").eq("key", keyOf(userId)).maybeSingle();
  if (error) {
    if (tableMissing(error)) return null;
    throw new AdminBrowsersUnavailable(`admin_settings read failed: ${error.code ?? ""} ${error.message}`);
  }
  if (!data) return { exists: false, list: [], stamp: null };
  return { exists: true, list: parseBrowsers(data.value), stamp: typeof data.updated_at === "string" ? data.updated_at : null };
}

function nextStamp(prev: string | null, now: number): string {
  const p = prev ? Date.parse(prev) : NaN;
  // Always later than the stamp it replaces, so a stale writer can never match it.
  return new Date(Number.isFinite(p) ? Math.max(now, p + 1) : now).toISOString();
}

async function save(d: Db, userId: string, prev: Loaded, list: AdminBrowser[], by: string): Promise<"ok" | "conflict" | "error"> {
  const updated_at = nextStamp(prev.stamp, Date.now());
  const value = storedValue(list);
  if (!prev.exists) {
    const { error } = await d.from("admin_settings").insert({ key: keyOf(userId), value, updated_at, updated_by: by });
    if (!error) return "ok";
    return error.code === "23505" ? "conflict" : "error";
  }
  if (!prev.stamp) return "error";
  const { data, error } = await d.from("admin_settings").update({ value, updated_at, updated_by: by }).eq("key", keyOf(userId)).eq("updated_at", prev.stamp).select("key");
  if (error) return "error";
  return (data ?? []).length ? "ok" : "conflict";
}

type Mutated = { status: "ok"; list: AdminBrowser[] } | { status: "legacy" } | { status: "failed" };

/**
 * Read, change, write with retries. `change` answers the new list, or null for
 * "nothing to write". "ok" carries the list now stored; "legacy" means there is
 * no store here (no table, no service key); "failed" means the database
 * answered with an error or every try lost the race: nothing was changed.
 */
async function mutate(userId: string, change: (cur: Loaded) => AdminBrowser[] | null): Promise<Mutated> {
  const d = db();
  if (!d) return { status: "legacy" };
  for (let i = 0; i < TRIES; i++) {
    let cur: Loaded | null;
    try {
      cur = await load(d, userId);
    } catch {
      return { status: "failed" };
    }
    if (!cur) return { status: "legacy" };
    const next = change(cur);
    if (!next) return { status: "ok", list: cur.list };
    const r = await save(d, userId, cur, next, userId).catch(() => "error" as const);
    if (r === "ok") return { status: "ok", list: next };
    if (r === "error") return { status: "failed" };
  }
  return { status: "failed" };
}

export type AdminBrowserVerdict = "ok" | "refused" | "legacy";

/**
 * Is this browser one of the admin's signed-in browsers?
 *  - "ok": yes.
 *  - "refused": the admin has a list and this browser is not on it (signed
 *    out, dropped as the oldest, or ended from Settings).
 *  - "legacy": no list yet, or no store here: use the old one-browser rule.
 * A real database error throws (never "ok", never a sign-out).
 */
export async function adminBrowserVerdict(userId: string, token: string): Promise<AdminBrowserVerdict> {
  const d = db();
  if (!d) return "legacy";
  const cur = await load(d, userId);
  if (!cur || !cur.exists) return "legacy";
  if (!findToken(cur.list, token)) return "refused";
  // "Last seen", at most every few minutes; never holds up the page.
  if (withSeen(cur.list, token, Date.now())) void touchAdminBrowser(userId, token).catch(() => undefined);
  return "ok";
}

async function touchAdminBrowser(userId: string, token: string): Promise<void> {
  await mutate(userId, (cur) => withSeen(cur.list, token, Date.now()));
}

/**
 * A new admin sign-in on this browser, recorded AFTER profiles.active_session_token
 * was written. `previousToken` is the token that was in that column before
 * this sign-in.
 *
 * While an account stays admin, that column is always the newest browser on
 * the list, or empty (its browser signed out). So a previous token that is
 * set but NOT on the list means the list is from an earlier admin period (the
 * account was a student in between and signed in as one): the old list is
 * dropped and starts over. Either way the browser named by the previous token
 * is kept when a list starts (turning this on signs nobody out).
 * "failed": the store is there but could not be written (the sign-in must fail).
 */
export async function recordAdminSignIn(input: { userId: string; token: string; label: string; previousToken: string | null; now?: number }): Promise<"ok" | "legacy" | "failed"> {
  const out = await mutate(input.userId, (cur) => {
    const stale = cur.exists && input.previousToken !== null && input.previousToken !== input.token && !findToken(cur.list, input.previousToken);
    const base = stale ? [] : cur.list;
    return withSignIn(base, input.token, input.now ?? Date.now(), input.label, { token: input.previousToken, fresh: !cur.exists || stale }).list;
  });
  if (out.status !== "ok") return out.status;
  return findToken(out.list, input.token) ? "ok" : "failed";
}

/**
 * The account signed in with a role that has one device (student, alumni):
 * any admin list it had is forgotten, so it cannot come back to life if the
 * account is made an admin again. Best effort.
 */
export async function forgetAdminBrowsers(userId: string): Promise<void> {
  const d = db();
  if (!d) return;
  const { error } = await d.from("admin_settings").delete().eq("key", keyOf(userId));
  if (error && !tableMissing(error)) console.error("admin_settings delete failed:", error.code, error.message);
}

/** Sign-out on this browser: only this browser's entry goes. */
export async function endThisAdminBrowser(userId: string, token: string): Promise<void> {
  await mutate(userId, (cur) => (cur.exists && findToken(cur.list, token) ? withoutBrowser(cur.list, findToken(cur.list, token)!.h) : null));
}

/**
 * "Sign out" on one other browser from Settings. Never this browser. True
 * only when the saved list no longer has it (a failed or lost write is false).
 */
export async function endAdminBrowser(userId: string, id: string, myToken: string): Promise<boolean> {
  let targetHash: string | null = null;
  const out = await mutate(userId, (cur) => {
    const mine = findToken(cur.list, myToken);
    const target = cur.list.find((e) => browserId(e) === id) ?? null;
    if (!cur.exists || !target || (mine && mine.h === target.h)) {
      targetHash = null;
      return null;
    }
    targetHash = target.h;
    return withoutBrowser(cur.list, target.h);
  });
  const h = targetHash as string | null;
  return out.status === "ok" && h !== null && !out.list.some((e) => e.h === h);
}

/** "Sign out all other devices": only this browser stays. "legacy": no store here (the caller falls back to the one-browser token). */
export async function endOtherAdminBrowsers(userId: string, myToken: string): Promise<"ok" | "legacy" | "failed"> {
  const out = await mutate(userId, (cur) => {
    const next = onlyThis(cur.list, myToken);
    // Before the first list: start one with just this browser, so the others are refused from now on.
    if (!cur.exists) return next.length ? next : withSignIn([], myToken, Date.now(), "This browser").list;
    return next;
  });
  if (out.status !== "ok") return out.status;
  return out.list.length === 1 && findToken(out.list, myToken) ? "ok" : "failed";
}

/**
 * "Sign out all other devices" asked from the phone app: the phone is not a
 * browser, so every browser goes. An empty saved list refuses every browser
 * (adminBrowserVerdict), and the one-browser token is cleared too, so the old
 * rule refuses them as well. "legacy": no store here, only the token rule.
 */
export async function endAllAdminBrowsers(userId: string): Promise<"ok" | "legacy" | "failed"> {
  const out = await mutate(userId, (cur) => (cur.exists && !cur.list.length ? null : []));
  if (out.status === "failed") return "failed";
  const d = db();
  if (d) {
    const { error } = await d.from("profiles").update({ active_session_token: null }).eq("id", userId);
    if (error) return "failed";
  }
  if (out.status === "legacy") return "legacy";
  return out.list.length === 0 ? "ok" : "failed";
}

export type BrowserView = { id: string; label: string; signedInAt: string; lastSeenAt: string | null; current: boolean };

/** For Settings: the admin's browsers, this one first. ready=false when there is no store here. */
export async function listAdminBrowsers(userId: string, myToken: string | null): Promise<{ ready: boolean; browsers: BrowserView[] }> {
  const d = db();
  if (!d) return { ready: false, browsers: [] };
  const cur = await load(d, userId).catch(() => null);
  if (!cur) return { ready: false, browsers: [] };
  const mine = myToken ? findToken(cur.list, myToken) : null;
  const views = cur.list.map((e) => ({ id: browserId(e), label: e.label, signedInAt: e.at, lastSeenAt: e.seen, current: Boolean(mine && mine.h === e.h) }));
  if (!cur.exists && myToken) views.push({ id: "current", label: "This browser", signedInAt: "", lastSeenAt: null, current: true });
  views.sort((a, b) => Number(b.current) - Number(a.current));
  return { ready: true, browsers: views };
}

/**
 * profiles.active_session_token for an admin holds the NEWEST browser's token
 * (as before). It is not used while the admin keeps the admin role, but if the
 * account is moved back to student it is the one browser that stays. So a
 * browser ended from Settings must not be left there.
 */
export async function clearProfileTokenIfBrowser(userId: string, id: string): Promise<void> {
  const d = db();
  if (!d) return;
  const { data } = await d.from("profiles").select("active_session_token").eq("id", userId).maybeSingle();
  const tok = (data?.active_session_token as string | null | undefined) ?? null;
  if (!tok) return;
  const h = tokenHash(tok);
  if (h === id || browserId({ h }) === id) await d.from("profiles").update({ active_session_token: null }).eq("id", userId).eq("active_session_token", tok);
}

/** "Sign out all other devices": this browser is the newest again. */
export async function setProfileToken(userId: string, token: string): Promise<void> {
  const d = db();
  if (!d) return;
  await d.from("profiles").update({ active_session_token: token }).eq("id", userId);
}
