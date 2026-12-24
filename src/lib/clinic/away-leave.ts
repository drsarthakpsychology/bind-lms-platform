import "server-only";
import { createHash } from "node:crypto";
import { overLimit, sessionsTaken } from "./leave";
import { balanceOf, loadBundle, must, myVisits, type Db } from "./data";
import { localDate } from "./time";
import { publishedWindow } from "./engine/published-window";

/**
 * One price for an OPD day a student cannot come (owner, 23 Dec 2026): once the schedule is
 * published it costs one leave, however it is asked. A stretch of days away saved after publishing
 * therefore writes the same approved leave an OPD leave would; one the student gave before
 * publishing costs nothing. The leave follows the stretch: taken away, it is cancelled (kept, never deleted).
 */
type Stretch = { id: string; cohort_id: string; user_id: string; from_date: string; to_date: string; status: string; created_at: string };

/** One leave per stretch: the same stretch always finds its own leave again. */
function leaveIdOf(rangeId: string): string {
  const h = createHash("sha256").update(`away-stretch|${rangeId}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** Call after the stretch is saved and before the schedule moves the days. Answers the leaves this stretch uses now. */
export async function leaveFollowsStretch(db: Db, r: Stretch, actor: string, now: number): Promise<number> {
  const id = leaveIdOf(r.id);
  const have = must(await db.from("clinic_leave_requests").select("*").eq("id", id).maybeSingle(), null as { id: string; status: string; session_ids: string[] } | null);
  const stop = async () => {
    if (have?.status === "approved") must(await db.from("clinic_leave_requests").update({ status: "cancelled" }).eq("id", id), null);
    return 0;
  };
  if (r.status !== "approved") return stop();
  const today = localDate(now);
  const win = await publishedWindow(db, r.cohort_id, r.user_id, today);
  // Before publishing, or given before it: their own answer, no leave.
  if (!win || !win.publishedAt || Date.parse(r.created_at) < Date.parse(win.publishedAt)) return stop();
  const b = await loadBundle(db, r.cohort_id, r.user_id, { now });
  const taken = sessionsTaken(b.leaves.filter((l) => l.id !== id), "leave");
  const inside = (date: string) => date >= r.from_date && date <= r.to_date;
  const coming = myVisits(b, r.user_id, today).filter((v) => inside(v.date) && v.date >= today && v.sessionId && !v.log).map((v) => v.sessionId!);
  // Days this stretch already moved are no longer on the schedule, but their leave was used.
  const kept = have?.status === "approved" ? have.session_ids.filter((s) => inside(b.sessionById.get(s)?.date ?? "")) : [];
  const sessionIds = [...new Set([...kept, ...coming])].filter((s) => !taken.has(s));
  if (!sessionIds.length) return stop();
  const others = { ...b, leaves: b.leaves.filter((l) => l.id !== id) };
  const at = new Date(now).toISOString();
  const row = { kind: "leave", session_ids: sessionIds, reason: "Days off OPD", status: "approved", over_limit: overLimit(balanceOf(others, r.user_id), sessionIds.length), decided_by: actor, decided_at: at };
  must(have ? await db.from("clinic_leave_requests").update(row).eq("id", id) : await db.from("clinic_leave_requests").insert({ id, user_id: r.user_id, cohort_id: r.cohort_id, created_at: at, ...row }), null);
  return sessionIds.length;
}
