import "server-only";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/server";
import { allowsManyDevices } from "@/lib/auth/admin-browsers-rules";
import { clearProfileTokenIfBrowser, endAdminBrowser, endAllAdminBrowsers, listAdminBrowsers } from "@/lib/auth/admin-browsers";
import { when } from "@/lib/auth/my-devices";
import { listActivePhones, signOutPhoneById, tableMissing } from "./devices";
import { ApiFail } from "./respond";
import type { AppUser } from "./guard";

/**
 * "Devices signed in" for an admin, asked from the phone app: the same list
 * and the same sign-out rules as the website's Settings section
 * (src/lib/auth/my-devices.ts, settings/device-actions.ts). Only the caller's
 * own rows are read or changed; every write is keyed by their own user id.
 * The phone asking is "This phone" and is never signed out from here.
 */

export type MyDeviceLine = { kind: "browser" | "phone"; id: string; name: string; detail: string; current: boolean };
export type MyDevicesData = { lines: MyDeviceLine[]; browsersReady: boolean; phonesReady: boolean };

const BROWSER_ID = /^[0-9a-f]{16}$/;
const PHONE_ID = /^[A-Za-z0-9._-]{1,80}$/;
export const signOutOneSchema = z.object({ kind: z.enum(["browser", "phone"]), id: z.string().min(1).max(80) });

function detail(signedIn: string | null, seen: string | null): string {
  const s = when(seen);
  const i = when(signedIn);
  if (s) return `Last seen ${s}`;
  if (i) return `Signed in ${i}`;
  return "Signed in";
}

/** This phone's own row id in app_devices (null before the database step, or no row). */
async function thisPhoneRow(user: AppUser): Promise<string | null> {
  const { data, error } = await createAdminClient().from("app_devices").select("id").eq("user_id", user.profile.id).eq("device_id", user.deviceId).eq("active", true).limit(1);
  if (error) {
    if (!tableMissing(error)) console.error("app_devices read failed:", error.code, error.message);
    return null;
  }
  const r = (data ?? [])[0] as { id: string } | undefined;
  return r ? String(r.id) : null;
}

function mustManyDevices(user: AppUser) {
  if (!allowsManyDevices(user.profile.role)) throw new ApiFail("forbidden");
}

export async function myDevices(user: AppUser): Promise<MyDevicesData> {
  mustManyDevices(user);
  const [b, p, mine] = await Promise.all([
    listAdminBrowsers(user.profile.id, null).catch(() => ({ ready: false, browsers: [] })),
    listActivePhones(user.profile.id, user.profile.role).catch(() => ({ ready: false, phones: [] })),
    thisPhoneRow(user).catch(() => null),
  ]);
  const phones = p.phones.map((x) => ({ kind: "phone" as const, id: x.id, name: `${x.name} (${x.platform === "ios" ? "iPhone" : "Android"} app)`, detail: x.id === mine ? "This phone" : detail(x.signedInAt, x.lastSeenAt), current: x.id === mine }));
  phones.sort((a, z2) => Number(z2.current) - Number(a.current));
  const browsers = b.browsers.filter((x) => x.id !== "current").map((x) => ({ kind: "browser" as const, id: x.id, name: x.label, detail: detail(x.signedInAt || null, x.lastSeenAt), current: false }));
  return { lines: [...phones, ...browsers], browsersReady: b.ready, phonesReady: p.ready };
}

const NOT_DONE = "Could not sign that device out. Try again.";

export async function signOutOne(user: AppUser, kind: "browser" | "phone", id: string): Promise<{ signedOut: true }> {
  mustManyDevices(user);
  if (kind === "browser") {
    if (!BROWSER_ID.test(id)) throw new ApiFail("bad_request", NOT_DONE);
    // No browser token: the phone is not one of the browsers, so any of them may go.
    const ok = await endAdminBrowser(user.profile.id, id, "").catch(() => false);
    if (!ok) throw new ApiFail("server_error", NOT_DONE);
    await clearProfileTokenIfBrowser(user.profile.id, id).catch(() => undefined);
  } else {
    if (!PHONE_ID.test(id)) throw new ApiFail("bad_request", NOT_DONE);
    if ((await thisPhoneRow(user)) === id) throw new ApiFail("bad_request", "This is the phone you are using. Use Log out instead.");
    const ok = await signOutPhoneById(user.profile.id, id).catch(() => false);
    if (!ok) throw new ApiFail("server_error", NOT_DONE);
  }
  return { signedOut: true };
}

/**
 * Every browser and every other phone. Also ends the account's other sign-ins
 * at Supabase (scope "others"), keeping only this phone's, so a copied
 * sign-in cannot be renewed (the website does the same).
 */
export async function signOutOthers(user: AppUser): Promise<{ signedOut: true }> {
  mustManyDevices(user);
  const browsers = await endAllAdminBrowsers(user.profile.id).catch(() => "failed" as const);
  if (browsers === "failed") throw new ApiFail("server_error", "Could not sign the other devices out. Try again.");
  const [p, mine] = await Promise.all([listActivePhones(user.profile.id, user.profile.role).catch(() => ({ ready: false, phones: [] })), thisPhoneRow(user)]);
  await Promise.all(p.phones.filter((x) => x.id !== mine).map((x) => signOutPhoneById(user.profile.id, x.id).catch(() => false)));
  await createAdminClient()
    .auth.admin.signOut(user.accessToken, "others")
    .catch(() => undefined);
  return { signedOut: true };
}
