import "server-only";
import { addDays, instant, localDate, weekday } from "@/lib/clinic/time";
import { pct, SUPABASE_DB_LIMIT_BYTES } from "@/lib/infra/limits";
import { batchIdFor, sendNotifications, type NotifyInput, type NotifyReport } from "@/lib/notify/send";
import { createAdminClient } from "@/lib/supabase/server";
import { loadClock } from "./clock";

/** One line every Monday from 9 to each Super Admin: storage, emails, the clock. Once a week, whoever runs it. */
export function mondayWords(x: { dbPercent: number | null; badEmails: number | null; clockLate: boolean }): { title: string; text: string } {
  const full = x.dbPercent ?? 0;
  const problems = [
    ...(full >= 80 ? ["storage is almost full"] : []),
    ...(x.badEmails ? [`${x.badEmails} ${x.badEmails === 1 ? "email" : "emails"} did not arrive`] : []),
    ...(x.clockLate ? ["reminders stopped"] : []),
  ];
  const used = full ? `${full} percent of storage used.` : "";
  if (!problems.length) return { title: "Everything is fine", text: used || "Nothing needs you this week." };
  const line = problems.join(", ");
  return { title: line.charAt(0).toUpperCase() + line.slice(1), text: `${used} Open Settings to look.`.trim() };
}

/** How full the database is, in percent. Null when it cannot be read. */
async function dbFill(db: ReturnType<typeof createAdminClient>): Promise<number | null> {
  try {
    const n = ((await db.rpc("infra_metrics")).data as { db_size_bytes?: unknown } | null)?.db_size_bytes;
    return typeof n === "number" ? pct(n, SUPABASE_DB_LIMIT_BYTES) : null;
  } catch {
    return null;
  }
}

export async function mondayLine(now: number, deps: { db?: ReturnType<typeof createAdminClient>; notify?: (i: NotifyInput) => Promise<NotifyReport> } = {}): Promise<{ sent: number; errors: string[] } | null> {
  const today = localDate(now);
  if (weekday(today) !== 1 || now < instant(today, "09:00") || now > instant(today, "21:00")) return null;
  const db = deps.db ?? createAdminClient();
  const batchId = batchIdFor(`monday-line:${today}`);
  // Told already: nothing is counted again.
  const had = await db.from("notifications").select("id").eq("batch_id", batchId).limit(1);
  if (had.error || (had.data ?? []).length) return { sent: 0, errors: [] };
  const [dbPercent, bad, clock, people] = await Promise.all([
    dbFill(db),
    db.from("email_sends").select("id", { count: "exact", head: true }).eq("status", "failed").gte("created_at", new Date(instant(addDays(today, -7), "00:00")).toISOString()),
    loadClock(db, now),
    db.from("profiles").select("id, is_test").eq("role", "admin").neq("status", "blocked"),
  ]);
  const ids = ((people.data ?? []) as { id: string; is_test?: boolean | null }[]).filter((p) => !p.is_test).map((p) => p.id);
  if (!ids.length) return { sent: 0, errors: [] };
  const w = mondayWords({ dbPercent, badEmails: bad.error ? null : (bad.count ?? 0), clockLate: clock.state === "late" });
  const r = await (deps.notify ?? sendNotifications)({ userIds: ids, title: w.title, html: `<p>${w.text}</p>`, sentBy: null, batchId });
  return { sent: r.created, errors: r.error ? [`monday line: ${r.error}`] : [] };
}
