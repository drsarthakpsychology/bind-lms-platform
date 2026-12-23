"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getSession } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/server";
import { setHideName } from "@/lib/points/view";

const NOT_READY = "This isn't switched on yet. Please try again later.";
const ALIAS_RE = /^[A-Za-z0-9 ._-]{2,20}$/;

async function me() {
  const s = await getSession();
  if (s.status !== "ok" || (s.profile.role !== "student" && s.profile.role !== "alumni")) return null;
  return s.profile;
}

/** Set (or clear) the name shown on the platform board and in mixed leagues. */
export async function saveAlias(raw: string): Promise<{ error: string | null; alias: string | null }> {
  const p = await me();
  if (!p) return { error: "Sign in as a student first.", alias: null };
  const alias = raw.replace(/\s+/g, " ").trim();
  if (alias && !ALIAS_RE.test(alias)) return { error: "Use 2 to 20 letters, numbers, spaces, dots, dashes or underscores.", alias: null };
  const { error } = await createAdminClient().from("profiles").update({ alias: alias || null }).eq("id", p.id);
  if (error) {
    if ((error as { code?: string }).code === "23505") return { error: "Someone already uses that name. Try another.", alias: null };
    return { error: /column|alias/i.test(error.message) ? NOT_READY : "Couldn't save. Try again.", alias: null };
  }
  revalidatePath("/leaderboard");
  return { error: null, alias: alias || null };
}

/** Show my name to my batch, or "A classmate". False: not saved. */
export async function showMyName(show: boolean): Promise<boolean> {
  const p = await me();
  if (!p) return false;
  const ok = await setHideName(p.id, !show);
  if (ok) updateTag("points-people");
  return ok;
}

const SHOP_CLOSED = "The points shop has closed.";

/** Installed apps (build 304) may still ask to buy or wear something: nothing is spent any more. */
export async function buyItem(): Promise<{ error: string | null }> {
  return { error: SHOP_CLOSED };
}
export async function wearLook(): Promise<{ error: string | null }> {
  return { error: SHOP_CLOSED };
}
