import "server-only";
import type { AppClosed } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { readSetting, SETTING } from "./app-settings";

/**
 * The app closed for repairs, with Kavya's words. Only students are stopped:
 * the check runs after "is this an admin", so no setting can lock an admin
 * out. When the setting cannot be read the app is open, and
 * APP_CLOSED_IGNORE=1 on Vercel opens it for everybody.
 *
 * Nothing a student did is lost: a write is answered 500 `server_error`,
 * which every app build already keeps and sends again. A read is 403.
 */
export const CLOSED_TEXT = "We are repairing the app. Your work is safe. Please come back a little later.";
/** A student's next OPD, own account, notices and this phone. */
const OPEN = ["/config", "/live", "/devices", "/notifications", "/settings", "/me/deletion-request", "/people", "/public", "/auth"];
const OPEN_READ = ["/me", "/clinic/today", "/clinic/week", "/clinic/opd", "/clinic/opd/day"];

export type Saved = { closed: boolean; message: string; backAt: string | null; since: string | null };
export async function savedClosed(): Promise<Saved> {
  const v = await readSetting(SETTING.closed);
  const text = (x: unknown) => (typeof x === "string" && x ? x : null);
  return { closed: v.closed === true, message: text(v.message) ?? CLOSED_TEXT, backAt: text(v.backAt), since: text(v.since) };
}

/** What students read while it is closed. Null: open. Never throws. */
export async function closedNow(): Promise<AppClosed | null> {
  if (process.env.APP_CLOSED_IGNORE === "1") return null;
  const s = await savedClosed().catch(() => null);
  return s?.closed ? { message: s.message, backAt: s.backAt } : null;
}

export const isStaff = (role: string | null | undefined) => role === "admin" || role === "view_admin";
/** `path` without /api/app/v1. */
export const openWhileClosed = (method: string, path: string) => OPEN.some((p) => path === p || path.startsWith(`${p}/`)) || (method === "GET" && OPEN_READ.includes(path));

/** The app's guard: refuses a student's request while closed. */
export async function assertOpen(role: string, method: string, path: string, closed: Promise<AppClosed | null> = closedNow()): Promise<void> {
  if (isStaff(role) || openWhileClosed(method, path)) return;
  const c = await closed;
  if (c) throw new ApiFail(method === "GET" ? "forbidden" : "server_error", c.message, { reason: "closed", ...c });
}
