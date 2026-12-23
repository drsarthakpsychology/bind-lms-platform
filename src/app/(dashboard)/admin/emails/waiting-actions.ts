"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { correctAddress, sendAllWaiting, type WaitingRun } from "@/lib/email/waiting";

/** Messages, Waiting: send what waits, up to today's allowance (Super Admin only). */
export async function sendWaitingEmailsAction(): Promise<WaitingRun> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Only the Super Admin can send emails.", sent: 0, failed: 0, left: 0 };
  const r = await sendAllWaiting(createAdminClient(), me.id);
  revalidatePath("/admin/emails");
  return r;
}

/** Correct the address of a student whose emails bounce (it is also their login). */
export async function correctAddressAction(userId: string, email: string): Promise<{ error: string | null }> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Only the Super Admin can change an address." };
  const r = await correctAddress(createAdminClient(), userId, email, me.id);
  revalidatePath("/admin/emails");
  return r;
}
