"use server";

import { revalidatePath } from "next/cache";
import { saveMobileNumber } from "@/app/(dashboard)/dashboard/actions";
import { requireSession } from "@/lib/auth/guards";
import { rateLimitWrite } from "@/lib/rate-limit";
import { validNumber } from "./rules";
import { askToHide, forgetNumberCheck, markTold } from "./store";

/**
 * "Continue" on the page about the number: the number as it stands there is kept, and, when the page said that
 * the team sees it (`team`), that they read so. Website and app.
 */
export async function continueWithNumber(raw: string, team: boolean): Promise<{ error: string | null }> {
  const me = await requireSession();
  if (!me || me.role !== "student") return { error: "Please sign in again." };
  if (!(await rateLimitWrite(`number:${me.id}`, 20))) return { error: "Slow down a moment and try again." };
  const next = validNumber(typeof raw === "string" ? raw.slice(0, 40) : "");
  if (!next) return { error: "This number is not complete. Outside India, begin with + and the country code." };
  if (next !== me.mobile_number) {
    const r = await saveMobileNumber(next);
    if (r.error) return r;
  }
  // The words on the page were true for them, or nothing is noted and the page about the team is still to come.
  const r = team === true && me.scope !== "lectures_only" ? await markTold(me.id) : { error: null };
  forgetNumberCheck(me.id);
  if (!r.error) revalidatePath("/", "layout");
  return r;
}

/** A reason instead of Continue: the number is hidden from the team at once, and they go on. The number as it stands there is kept when it is complete. */
export async function hideWithReason(raw: string, reason: string, key: string): Promise<{ error: string | null }> {
  const me = await requireSession();
  if (!me || me.role !== "student") return { error: "Please sign in again." };
  if (!(await rateLimitWrite(`number:${me.id}`, 20))) return { error: "Slow down a moment and try again." };
  const text = typeof reason === "string" ? reason.replace(/\r\n?/g, "\n").trim().slice(0, 2000) : "";
  if (!text) return { error: "Write a line first." };
  if (typeof key !== "string" || !/^[A-Za-z0-9_.:-]{8,100}$/.test(key)) return { error: "That was not sent. Try again." };
  const r = await askToHide(me.id, text, key);
  if (r.error) return r;
  const next = validNumber(typeof raw === "string" ? raw.slice(0, 40) : "");
  // The reason is in. A number that did not save is asked for again, without a word about the team.
  if (next && next !== me.mobile_number) await saveMobileNumber(next);
  revalidatePath("/", "layout");
  return { error: null };
}
