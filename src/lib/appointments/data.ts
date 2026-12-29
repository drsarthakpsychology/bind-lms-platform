import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { displayName } from "@/lib/learn/leaderboard";
import { slotKey } from "./slots";

export type BookingStatus = "pending" | "accepted" | "rejected" | "completed";

export const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "Pending",
  accepted: "Scheduled",
  rejected: "Rejected",
  completed: "Completed",
};

export type Booking = {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string | null;
  cohortName: string | null;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:MM"
  note: string | null;
  status: BookingStatus;
  createdAt: string;
};

type BookingRow = {
  id: string;
  user_id: string;
  cohort_id: string | null;
  date: string;
  time: string;
  note: string | null;
  status: BookingStatus;
  created_at: string;
};

/** True when the bookings table exists yet. */
export async function bookingsReady(): Promise<boolean> {
  const { error } = await createAdminClient().from("opd_call_bookings").select("id").limit(1);
  return !error;
}

/** This student's running cohort (status "active"), or null when none. */
export async function activeCohortFor(userId: string): Promise<{ id: string; name: string } | null> {
  const admin = createAdminClient();
  const { data, error } = await admin.from("cohort_members").select("cohort_id, cohorts(id, name, status)").eq("user_id", userId);
  if (error) return null;
  for (const r of data ?? []) {
    const c = Array.isArray(r.cohorts) ? r.cohorts[0] : r.cohorts;
    if (c && c.status === "active") return { id: String(c.id), name: String(c.name) };
  }
  return null;
}

async function decorate(rows: BookingRow[]): Promise<Booking[]> {
  if (!rows.length) return [];
  const admin = createAdminClient();
  const userIds = [...new Set(rows.map((r) => r.user_id))];
  const cohortIds = [...new Set(rows.map((r) => r.cohort_id).filter(Boolean))] as string[];
  const [{ data: profiles }, { data: cohorts }] = await Promise.all([
    admin.from("profiles").select("id, name, email, mobile_number").in("id", userIds),
    cohortIds.length ? admin.from("cohorts").select("id, name").in("id", cohortIds) : Promise.resolve({ data: [] as { id: string; name: string }[] }),
  ]);
  const prof = new Map((profiles ?? []).map((p) => [p.id, p]));
  const cohortName = new Map((cohorts ?? []).map((c) => [c.id, c.name]));
  return rows.map((r) => {
    const p = prof.get(r.user_id);
    return {
      id: r.id,
      userId: r.user_id,
      name: p ? displayName(p.name ?? null, String(p.email ?? "")) : "A student",
      email: String(p?.email ?? ""),
      phone: (p?.mobile_number as string | null) ?? null,
      cohortName: r.cohort_id ? (cohortName.get(r.cohort_id) ?? null) : null,
      date: r.date,
      time: r.time,
      note: r.note,
      status: r.status,
      createdAt: r.created_at,
    };
  });
}

/** This student's bookings, newest first. */
export async function loadMyBookings(userId: string): Promise<Booking[]> {
  const admin = createAdminClient();
  const { data, error } = await admin.from("opd_call_bookings").select("id, user_id, cohort_id, date, time, note, status, created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(100);
  if (error || !data?.length) return [];
  return decorate(data as BookingRow[]);
}

/** Every booking for the admin page, newest first. */
export async function loadAdminBookings(): Promise<Booking[]> {
  const admin = createAdminClient();
  const { data, error } = await admin.from("opd_call_bookings").select("id, user_id, cohort_id, date, time, note, status, created_at").order("created_at", { ascending: false }).limit(500);
  if (error || !data?.length) return [];
  return decorate(data as BookingRow[]);
}

/** The slots already taken by a pending or scheduled booking, from `fromDate` on. */
export async function takenSlots(fromDate: string): Promise<Set<string>> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("opd_call_bookings")
    .select("date, time")
    .in("status", ["pending", "accepted"])
    .gte("date", fromDate);
  if (error || !data?.length) return new Set();
  return new Set((data as { date: string; time: string }[]).map((r) => slotKey(r.date, r.time)));
}

/** New requests waiting for the admin (the inbox count). */
export async function pendingCallCount(): Promise<number> {
  const { count, error } = await createAdminClient().from("opd_call_bookings").select("id", { count: "exact", head: true }).eq("status", "pending");
  return error ? 0 : count ?? 0;
}
