"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { rateLimitWrite } from "@/lib/rate-limit";
import { activeCohortFor, takenSlots } from "@/lib/appointments/data";
import { bookableDates, istDate, slotKey, SLOT_TIMES } from "@/lib/appointments/slots";
import { notifyAdminsOfBooking } from "@/lib/notify/appointments";

type R = { error: string | null; id?: string };

const clean = (s: string, max: number) => s.replace(/\s+/g, " ").trim().slice(0, max);

/**
 * Book a call. Students in a running batch only. The date and time are checked
 * again here (never trusted from the form), the slot cannot already be taken,
 * and one student cannot hold two open bookings.
 */
export async function bookCall(input: { date: string; time: string; note?: string }): Promise<R> {
  const me = await requireSession();
  if (!me) return { error: "Please sign in again." };
  if (me.role !== "student") return { error: "Only students book calls here." };

  const cohort = await activeCohortFor(me.id);
  if (!cohort) return { error: "Call booking is open only to students in a running batch." };

  if (!(await rateLimitWrite(`callbook:${me.id}`, 10))) return { error: "Slow down a moment and try again." };

  const date = (input.date ?? "").trim();
  const time = (input.time ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Pick a date." };
  if (!(SLOT_TIMES as readonly string[]).includes(time)) return { error: "Pick a time." };
  const today = istDate();
  if (!bookableDates(today).includes(date)) return { error: "That date is not open for booking." };

  const taken = await takenSlots(today);
  if (taken.has(slotKey(date, time))) return { error: "That slot was just taken. Pick another." };

  const admin = createAdminClient();
  const { data: open } = await admin.from("opd_call_bookings").select("id").eq("user_id", me.id).in("status", ["pending", "accepted"]).maybeSingle();
  if (open) return { error: "You already have a call booked or waiting." };

  const note = input.note ? clean(input.note, 500) || null : null;
  const { data, error } = await admin
    .from("opd_call_bookings")
    .insert({ user_id: me.id, cohort_id: cohort.id, date, time, note, status: "pending" })
    .select("id")
    .single();
  if (error) {
    if (error.code === "23505") return { error: "That slot was just taken. Pick another." };
    if (error.code === "42P01") return { error: "Call booking is not set up yet. Ask your admin to run the new database step." };
    return { error: "Could not book it. Try again." };
  }

  await notifyAdminsOfBooking({ studentId: me.id, date, time });
  revalidatePath("/help");
  revalidatePath("/admin");
  revalidatePath("/admin/appointments");
  return { error: null, id: data.id as string };
}
