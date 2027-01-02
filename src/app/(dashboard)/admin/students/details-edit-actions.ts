"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { rateLimitWrite } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/server";
import { loadEditableDetails, saveStudentDetails } from "@/lib/profile-details/admin-edit";
import { CHANGED, revOf } from "@/lib/ops/seen";
import { changeSignIn, type SignInChange } from "@/lib/profile-details/admin-sign-in";
import { decideNumberAsk, setTeamNumberHidden } from "@/lib/profile-number/store";
import type { Details } from "@/lib/profile-details/fields";

export type EditDetailsState = { error: string | null; errors?: Partial<Record<keyof Details, string>>; note?: string; /** Somebody else saved it since this page read it: nothing was written. */ changed?: boolean; /** With `seen`, after a save that failed: what stands there now. */ now?: Details };

/** "Save" in the Edit details box on a student's page. */
export async function editStudentDetails(userId: string, raw: Partial<Details>, /** What the form showed when it opened. */ seen?: Details): Promise<EditDetailsState> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  if (typeof userId !== "string" || !/^[0-9a-f-]{36}$/i.test(userId)) return { error: "This student could not be found." };
  if (!(await rateLimitWrite(`web:student-details:${me.id}`, 30))) return { error: "Slow down a moment and try again." };
  const db = createAdminClient();
  if (seen) {
    const now = (await loadEditableDetails(db, userId))?.values;
    if (now && revOf(now) !== revOf(seen)) return { error: CHANGED, changed: true, now };
  }
  const r = await saveStudentDetails(db, { id: me.id, email: me.email ?? null }, userId, raw ?? {});
  // A part may have been saved: the next Save starts from there.
  if (!r.ok) return { error: r.message, errors: r.errors, ...(seen && r.code === "failed" ? { now: (await loadEditableDetails(db, userId))?.values } : {}) };
  if (r.changed.length) revalidatePath("/", "layout");
  return { error: null, note: !r.changed.length ? "Nothing changed." : r.logged ? "Saved." : "Saved, but the change history could not be written." };
}

/** "Change" beside the sign-in email or the roll number on a student's page. */
export async function editSignIn(userId: string, raw: { email?: string; rollNumber?: string }, /** The one the page showed. */ seen?: string): Promise<EditDetailsState & { is?: string }> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  if (typeof userId !== "string" || !/^[0-9a-f-]{36}$/i.test(userId)) return { error: "This student could not be found." };
  const change: SignInChange | null = typeof raw?.email === "string" ? { email: raw.email.slice(0, 254) } : typeof raw?.rollNumber === "string" ? { rollNumber: raw.rollNumber.slice(0, 40) } : null;
  if (!change) return { error: "Nothing to change." };
  if (!(await rateLimitWrite(`web:student-sign-in:${me.id}`, 20))) return { error: "Slow down a moment and try again." };
  const db = createAdminClient();
  if (typeof seen === "string") {
    const now = await loadEditableDetails(db, userId);
    const is = now ? (("email" in change ? now.email : now.rollNumber) ?? "") : null;
    if (is !== null && is.trim().toLowerCase() !== seen.trim().toLowerCase()) return { error: CHANGED, changed: true, is };
  }
  const r = await changeSignIn(db, { id: me.id, email: me.email ?? null }, userId, change);
  if (!r.ok) return { error: r.message };
  if (r.changed) revalidatePath("/", "layout");
  return { error: null, note: r.note ?? (!r.changed ? "Nothing changed." : r.logged ? "Saved." : "Saved, but the change history could not be written.") };
}

/** "The OPD team sees their number" on a student's page. */
export async function hideTeamNumber(userId: string, hidden: boolean): Promise<{ error: string | null }> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  if (typeof userId !== "string" || !/^[0-9a-f-]{36}$/i.test(userId) || typeof hidden !== "boolean") return { error: "This student could not be found." };
  if (!(await rateLimitWrite(`web:team-number:${me.id}`, 30))) return { error: "Slow down a moment and try again." };
  const r = await setTeamNumberHidden({ id: me.id, email: me.email ?? null }, userId, hidden);
  if (!r.error) revalidatePath(`/admin/students/${userId}`);
  return r;
}

/** Under the message with the reason: keep the number hidden from the team, or show it. */
export async function decideNumber(doubtId: string, keep: boolean): Promise<{ error: string | null }> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  if (typeof doubtId !== "string" || !/^[0-9a-f-]{36}$/i.test(doubtId) || typeof keep !== "boolean") return { error: "That message is gone." };
  if (!(await rateLimitWrite(`web:team-number:${me.id}`, 30))) return { error: "Slow down a moment and try again." };
  return decideNumberAsk({ id: me.id, email: me.email ?? null }, doubtId, keep);
}
