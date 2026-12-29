"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { notifyStudentOfDecision } from "@/lib/notify/appointments";

type R = { error: string | null };

function refresh() {
  revalidatePath("/admin/appointments");
  revalidatePath("/admin");
  revalidatePath("/help");
}

/** Accept or reject a pending call booking. The student is told either way. */
export async function decideCall(id: string, decision: "accepted" | "rejected"): Promise<R> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  if (decision !== "accepted" && decision !== "rejected") return { error: "Pick accept or reject." };
  const admin = createAdminClient();
  const { data } = await admin.from("opd_call_bookings").select("user_id, date, time, status").eq("id", id).maybeSingle();
  if (!data) return { error: "That booking is gone." };
  if (data.status !== "pending") return { error: "That booking was already decided." };
  const { error } = await admin
    .from("opd_call_bookings")
    .update({ status: decision, decided_at: new Date().toISOString(), decided_by: me.id })
    .eq("id", id)
    .eq("status", "pending");
  if (error) return { error: "Could not save that. Try again." };
  await notifyStudentOfDecision({ userId: data.user_id as string, accepted: decision === "accepted", date: data.date as string, time: data.time as string, sentBy: me.id });
  refresh();
  return { error: null };
}

/** A scheduled call is over: mark it completed. */
export async function markCallCompleted(id: string): Promise<R> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  const admin = createAdminClient();
  const { data } = await admin.from("opd_call_bookings").select("status").eq("id", id).maybeSingle();
  if (!data) return { error: "That booking is gone." };
  if (data.status !== "accepted") return { error: "Only a scheduled call can be marked done." };
  const { error } = await admin.from("opd_call_bookings").update({ status: "completed", decided_at: new Date().toISOString() }).eq("id", id).eq("status", "accepted");
  if (error) return { error: "Could not save that. Try again." };
  refresh();
  return { error: null };
}
