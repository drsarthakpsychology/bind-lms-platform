"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/guards";
import { SESSION_COOKIE } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { rateLimitWrite } from "@/lib/rate-limit";
import { clearProfileTokenIfBrowser, endAdminBrowser, endOtherAdminBrowsers, setProfileToken } from "@/lib/auth/admin-browsers";
import { signOutAllPhones, signOutPhoneById } from "@/lib/app-api/devices";

/**
 * Settings, "Devices signed in": an admin ends their own other sign-ins.
 * Admins only (requireAdmin runs the full session check, so a browser that was
 * itself signed out cannot use these). Only the caller's own rows are touched:
 * every write is keyed by their own user id.
 */

type R = { error: string | null };

const NOT_DONE = "That device was not signed out. Check your internet and try again.";
const BROWSER_ID = /^[0-9a-f]{16}$/;
const PHONE_ID = /^[A-Za-z0-9._-]{1,80}$/;

async function me() {
  const profile = await requireAdmin();
  if (!profile) return null;
  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? null;
  return token ? { profile, token } : null;
}

/** Sign out one other browser or one phone. */
export async function signOutOneDevice(kind: "browser" | "phone", id: string): Promise<R> {
  const m = await me();
  if (!m) return { error: "Please sign in again." };
  if (!(await rateLimitWrite(`web:devices:${m.profile.id}`, 30))) return { error: "Slow down a moment and try again." };
  if (kind === "browser") {
    if (!BROWSER_ID.test(id)) return { error: NOT_DONE };
    // True only once the saved list no longer has it.
    const ok = await endAdminBrowser(m.profile.id, id, m.token).catch(() => false);
    if (!ok) return { error: NOT_DONE };
    await clearProfileTokenIfBrowser(m.profile.id, id).catch(() => undefined);
  } else {
    if (!PHONE_ID.test(id)) return { error: NOT_DONE };
    const ok = await signOutPhoneById(m.profile.id, id).catch(() => false);
    if (!ok) return { error: NOT_DONE };
  }
  revalidatePath("/settings");
  return { error: null };
}

/**
 * Sign out every other browser and every phone. Also ends the account's other
 * Supabase sign-ins (scope "others"), so a copied sign-in cannot be renewed.
 */
export async function signOutOtherDevices(): Promise<R> {
  const m = await me();
  if (!m) return { error: "Please sign in again." };
  if (!(await rateLimitWrite(`web:devices:${m.profile.id}`, 30))) return { error: "Slow down a moment and try again." };
  // The list must be saved before anything else changes; "legacy" (no list
  // store here) falls back to the one-browser token set just below.
  const browsers = await endOtherAdminBrowsers(m.profile.id, m.token).catch(() => "failed" as const);
  if (browsers === "failed") return { error: "The other devices were not signed out. Check your internet and try again." };
  await setProfileToken(m.profile.id, m.token).catch(() => undefined);
  await signOutAllPhones(m.profile.id);
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "others" }).catch(() => undefined);
  revalidatePath("/settings");
  return { error: null };
}
