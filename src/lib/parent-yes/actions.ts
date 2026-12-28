"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { isUuid } from "@/lib/clinic/schemas";
import { rateLimitWrite } from "@/lib/rate-limit";
import { prepareFile, saveAge, saveYes, withdrawYes, type Result } from "./store";
import type { YesForm } from "./rules";

/** The card "A parent's yes" on a student's page. Full admins only, checked here for every call. */
async function gate(userId: unknown): Promise<{ by: { id: string; email: string | null }; userId: string } | { error: string }> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  if (typeof userId !== "string" || !isUuid(userId)) return { error: "This student could not be found." };
  if (!(await rateLimitWrite(`web:parent-yes:${me.id}`, 40))) return { error: "Slow down a moment and try again." };
  return { by: { id: me.id, email: me.email ?? null }, userId };
}

function fresh(r: Result): Result {
  // The card, the count on Students, and the student's own row.
  if (!r.error) revalidatePath("/", "layout");
  return r;
}

export async function saveParentAge(userId: string, raw: { answer: string; month?: string; year?: string }): Promise<Result> {
  const g = await gate(userId);
  return "error" in g ? g : fresh(await saveAge(g.by, g.userId, raw));
}

export async function prepareParentFile(userId: string, file: { type: string; size: number }): Promise<{ ok: true; path: string; token: string } | { ok: false; error: string }> {
  const g = await gate(userId);
  return "error" in g ? { ok: false, error: g.error } : prepareFile(g.userId, file);
}

export async function saveParentYes(userId: string, raw: { form: YesForm; file: string | null; keepFile: boolean; key: string }): Promise<Result> {
  const g = await gate(userId);
  return "error" in g ? g : fresh(await saveYes(g.by, g.userId, raw));
}

export async function withdrawParentYes(userId: string, yesId: string, reason: string): Promise<Result> {
  const g = await gate(userId);
  if ("error" in g) return g;
  if (typeof yesId !== "string" || !isUuid(yesId)) return { error: "This has changed in the meantime. Refresh the page." };
  return fresh(await withdrawYes(g.by, g.userId, yesId, reason));
}
