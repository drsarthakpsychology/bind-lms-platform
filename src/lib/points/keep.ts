import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { readPoints, toKept, type KeptRow } from "./data";

/**
 * Keeps the weekly totals (weekly_points): every ten minutes, with the clinic
 * reminders. This week and last week are written again, older weeks only when
 * they were never kept. Before the database step it does nothing.
 */
export async function keepWeeklyPoints(admin: ReturnType<typeof createAdminClient> = createAdminClient(), now: Date = new Date()): Promise<{ ok: boolean; rows: number; note?: string }> {
  const p = await readPoints(admin, now);
  if (!p.ready) return { ok: false, rows: 0, note: "Run the database step 2026_12_23_points.sql first." };
  const at = new Date().toISOString();
  const rows: (KeptRow & { updated_at: string })[] = [];
  for (const [week, people] of p.weeks) if (week >= p.from) for (const [user, w] of people) rows.push({ ...toKept(week, user, w), updated_at: at });
  // Someone whose only points were taken back (an accepted day undone) must not keep the old total.
  const had = await admin.from("weekly_points").select("week, user_id").gte("week", p.from).gte("total", 1).limit(1000);
  if (!had.error) for (const r of (had.data ?? []) as { week: string; user_id: string }[]) if (!p.weeks.get(r.week)?.has(r.user_id)) rows.push({ week: r.week, user_id: r.user_id, questions: 0, days: 0, cases: 0, attendance: 0, total: 0, day_mask: 0, updated_at: at });
  // Only people who still exist: a record can outlive its profile for a moment.
  const ids = new Set<string>();
  const wanted = [...new Set(rows.map((r) => r.user_id))];
  for (let i = 0; i < wanted.length; i += 200) {
    const { data, error } = await admin.from("profiles").select("id").in("id", wanted.slice(i, i + 200));
    if (error) return { ok: false, rows: 0, note: `profiles: ${error.message}` };
    for (const r of data ?? []) ids.add(r.id as string);
  }
  const go = rows.filter((r) => ids.has(r.user_id));
  for (let i = 0; i < go.length; i += 500) {
    const { error } = await admin.from("weekly_points").upsert(go.slice(i, i + 500), { onConflict: "week,user_id" });
    if (error) return { ok: false, rows: i, note: error.message };
  }
  return { ok: true, rows: go.length };
}
